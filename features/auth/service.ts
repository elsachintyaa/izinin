// Logika bisnis auth. Tanpa next/headers supaya bisa diuji langsung.
import type { RowDataPacket } from "mysql2/promise";
import { db, tx } from "@/lib/db";
import { DUMMY_HASH, hashPassword, newId, normalizeCode, sha256Hex, verifyPassword } from "@/lib/security";

export type AuthError =
  | "invalid_credentials" | "too_many_attempts" | "inactive_account"
  | "invitation_invalid" | "invitation_inactive" | "invitation_expired" | "invitation_exhausted"
  | "email_mismatch" | "email_taken" | "company_inactive";

export class AuthFailure extends Error { constructor(public code: AuthError) { super(code); } }

const MAX_ATTEMPTS = 5;
const WINDOW_MIN = 15;

export async function authenticate(email: string, password: string, ip: string): Promise<{ userId: string; role: "employee" | "hr" }> {
  const [att] = await db.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS n FROM login_attempts WHERE (email = ? OR ip = ?) AND created_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)",
    [email, ip, WINDOW_MIN],
  );
  if (Number(att[0].n) >= MAX_ATTEMPTS) throw new AuthFailure("too_many_attempts");

  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT u.id, u.password_hash, p.role, p.employment_status, c.is_active
       FROM users u JOIN profiles p ON p.id = u.id JOIN companies c ON c.id = p.company_id WHERE u.email = ?`, [email]);
  const row = rows[0];
  const ok = await verifyPassword(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !ok) {
    await db.query("INSERT INTO login_attempts (email, ip) VALUES (?, ?)", [email, ip]);
    throw new AuthFailure("invalid_credentials");
  }
  if (row.employment_status !== "active" || !row.is_active) throw new AuthFailure("inactive_account");
  await db.query("DELETE FROM login_attempts WHERE email = ?", [email]);
  await db.query("UPDATE users SET last_login_at = NOW() WHERE id = ?", [row.id]);
  return { userId: row.id, role: row.role };
}

interface InviteRow extends RowDataPacket {
  id: string; company_id: string; invitation_type: "email" | "company_code"; invited_email: string | null;
  expires_at: Date; max_uses: number; used_count: number; is_active: number; company_active: number; company_name: string;
}
function assertUsable(inv: InviteRow | undefined): asserts inv is InviteRow {
  if (!inv) throw new AuthFailure("invitation_invalid");
  if (!inv.is_active) throw new AuthFailure("invitation_inactive");
  if (new Date(inv.expires_at).getTime() <= Date.now()) throw new AuthFailure("invitation_expired");
  if (inv.used_count >= inv.max_uses) throw new AuthFailure("invitation_exhausted");
  if (!inv.company_active) throw new AuthFailure("company_inactive");
}
const INVITE_SQL = `SELECT i.*, c.is_active AS company_active, c.name AS company_name FROM invitations i JOIN companies c ON c.id = i.company_id`;

/** Untuk halaman /invite/[token]: cek tanpa mengonsumsi. */
export async function checkInvitation(kind: "email" | "company_code", secret: string) {
  const col = kind === "email" ? "token_hash" : "code_hash";
  const hash = sha256Hex(kind === "email" ? secret : normalizeCode(secret));
  const [rows] = await db.query<InviteRow[]>(`${INVITE_SQL} WHERE i.${col} = ?`, [hash]);
  try {
    assertUsable(rows[0]);
    return { valid: true as const, invitedEmail: rows[0].invited_email, companyName: rows[0].company_name };
  } catch (e) {
    if (e instanceof AuthFailure) return { valid: false as const, reason: e.code };
    throw e;
  }
}

/** Satu transaksi: kunci undangan, validasi, naikkan used_count, buat akun + profil. Aman dari balapan. */
export async function registerWithInvitation(input: { kind: "email" | "company_code"; secret: string; email: string; fullName: string; password: string }) {
  const col = input.kind === "email" ? "token_hash" : "code_hash";
  const hash = sha256Hex(input.kind === "email" ? input.secret : normalizeCode(input.secret));
  const passwordHash = await hashPassword(input.password); // di luar transaksi: bcrypt lambat

  return tx(async (conn) => {
    const [rows] = await conn.query<InviteRow[]>(`${INVITE_SQL} WHERE i.${col} = ? FOR UPDATE`, [hash]);
    const inv = rows[0];
    assertUsable(inv);
    if (inv.invitation_type === "email" && input.email !== inv.invited_email) throw new AuthFailure("email_mismatch");

    const [dup] = await conn.query<RowDataPacket[]>("SELECT 1 FROM users WHERE email = ?", [input.email]);
    if (dup.length) throw new AuthFailure("email_taken");

    // nomor karyawan berurutan per perusahaan (baris perusahaan dikunci)
    const [cmp] = await conn.query<RowDataPacket[]>("SELECT next_employee_no FROM companies WHERE id = ? FOR UPDATE", [inv.company_id]);
    const empNo = `EMP-${String(cmp[0].next_employee_no).padStart(4, "0")}`;
    await conn.query("UPDATE companies SET next_employee_no = next_employee_no + 1 WHERE id = ?", [inv.company_id]);

    await conn.query(
      /* is_active dihitung SEBELUM used_count dinaikkan (MySQL mengevaluasi SET dari kiri ke kanan)*/
      "UPDATE invitations SET is_active = IF(used_count + 1 >= max_uses, 0, is_active), used_count = used_count + 1 WHERE id = ?"
    , [inv.id]);

    const userId = newId();
    await conn.query("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)", [userId, input.email, passwordHash]);
    // role SELALU 'employee' di sini; tidak pernah dibaca dari input
    await conn.query(
      "INSERT INTO profiles (id, company_id, employee_number, full_name, email, role) VALUES (?, ?, ?, ?, ?, 'employee')",
      [userId, inv.company_id, empNo, input.fullName, input.email]);
    await conn.query(
      "INSERT INTO audit_logs (company_id, actor_id, action, entity_type, entity_id, metadata) VALUES (?, ?, 'invitation.redeemed', 'invitation', ?, ?)",
      [inv.company_id, userId, inv.id, JSON.stringify({ type: inv.invitation_type })]);
    return { userId };
  }).catch((e: unknown) => {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY") throw new AuthFailure("email_taken");
    throw e;
  });
}
