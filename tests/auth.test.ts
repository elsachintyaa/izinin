// Uji logika auth terhadap MariaDB/MySQL nyata. Jalankan: DB_NAME=izinin_test npm run test:auth
import { db } from "@/lib/db";
import { AuthFailure, authenticate, checkInvitation, registerWithInvitation } from "@/features/auth/service";
import { newId, normalizeCode, sha256Hex, hashPassword } from "@/lib/security";

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, d?: unknown) => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : "  -> " + JSON.stringify(d)}`); };
const code = async (p: Promise<unknown>) => { try { await p; return "ok"; } catch (e) { return e instanceof AuthFailure ? e.code : `ERR:${(e as Error).message}`; } };
const PW = "Rahasia123";
const C1 = "11111111-1111-1111-1111-111111111111";

async function setup() {
  for (const t of ["sessions", "login_attempts", "notifications", "leave_requests", "invitations", "profiles", "users"]) await db.query(`DELETE FROM ${t}`);
  await db.query("UPDATE companies SET next_employee_no = 1");
  const hr = newId();
  await db.query("INSERT INTO users (id,email,password_hash) VALUES (?,?,?)", [hr, "hr@demo.com", await hashPassword(PW)]);
  await db.query("INSERT INTO profiles (id,company_id,employee_number,full_name,email,role) VALUES (?,?,?,?,?,'hr')", [hr, C1, "EMP-0000", "HR Satu", "hr@demo.com"]);
  return hr;
}
async function invite(hr: string, kind: "email" | "company_code", secret: string, o: { email?: string; max?: number; hours?: number } = {}) {
  const exp = new Date(Date.now() + (o.hours ?? 24 * 7) * 3600000);
  const hash = sha256Hex(kind === "company_code" ? normalizeCode(secret) : secret);
  if (kind === "email") await db.query("INSERT INTO invitations (id,company_id,invitation_type,invited_email,token_hash,created_by,expires_at,max_uses) VALUES (?,?,?,?,?,?,?,1)", [newId(), C1, "email", o.email, hash, hr, exp]);
  else await db.query("INSERT INTO invitations (id,company_id,invitation_type,code_hash,created_by,expires_at,max_uses) VALUES (?,?,?,?,?,?,?)", [newId(), C1, "company_code", hash, hr, exp, o.max ?? 1]);
}
const reg = (kind: "email" | "company_code", secret: string, email: string, extra: object = {}) =>
  registerWithInvitation({ kind, secret, email, fullName: "Karyawan Uji", password: PW, ...extra });

async function main() {
  const hr = await setup();

  // --- login
  ok("login HR benar", (await authenticate("hr@demo.com", PW, "1.1.1.1")).role === "hr");
  ok("password salah ditolak", await code(authenticate("hr@demo.com", "salahsalah1", "2.2.2.2")) === "invalid_credentials");
  ok("email tak dikenal: pesan sama (tidak membocorkan)", await code(authenticate("nobody@demo.com", PW, "3.3.3.3")) === "invalid_credentials");
  for (let i = 0; i < 5; i++) await code(authenticate("hr@demo.com", "salahsalah1", "9.9.9.9"));
  ok("dibatasi setelah 5x gagal (password benar pun ditolak)", await code(authenticate("hr@demo.com", PW, "8.8.8.8")) === "too_many_attempts");
  await db.query("DELETE FROM login_attempts");
  const [pw] = await db.query<any[]>("SELECT password_hash FROM users WHERE email='hr@demo.com'");
  ok("password disimpan sebagai hash bcrypt", /^\$2[aby]\$12\$/.test(pw[0].password_hash) && !pw[0].password_hash.includes(PW));

  // --- undangan email
  await invite(hr, "email", "tok-budi-0123456789abcdef", { email: "budi@demo.com" });
  ok("cek undangan valid", (await checkInvitation("email", "tok-budi-0123456789abcdef")).valid === true);
  ok("email berbeda ditolak", await code(reg("email", "tok-budi-0123456789abcdef", "lain@demo.com")) === "email_mismatch");
  ok("token palsu ditolak", await code(reg("email", "tok-salah-xxxxxxxxxxxxxxxx", "budi@demo.com")) === "invitation_invalid");
  const r = await reg("email", "tok-budi-0123456789abcdef", "budi@demo.com", { role: "hr", company_id: "x" } as object);
  const [bp] = await db.query<any[]>("SELECT role, company_id, employee_number FROM profiles WHERE id=?", [r.userId]);
  ok("registrasi ok; role tetap employee; perusahaan dari undangan; no. karyawan dibuat", bp[0].role === "employee" && bp[0].company_id === C1 && bp[0].employee_number === "EMP-0001", bp);
  ok("token sekali pakai", ["invitation_inactive", "invitation_exhausted"].includes(await code(reg("email", "tok-budi-0123456789abcdef", "budi@demo.com"))));
  ok("karyawan baru bisa login", (await authenticate("budi@demo.com", PW, "4.4.4.4")).role === "employee");

  // --- kode perusahaan
  await invite(hr, "company_code", "IZN-AAAA-BBBB", { max: 2 });
  ok("kode: input huruf kecil/spasi dinormalkan", await code(reg("company_code", " izn-aaaa-bbbb ", "c1@demo.com")) === "ok");
  ok("kode: pemakaian ke-2 ok", await code(reg("company_code", "IZN-AAAA-BBBB", "c2@demo.com")) === "ok");
  ok("kode: ke-3 ditolak (batas pakai)", ["invitation_inactive", "invitation_exhausted"].includes(await code(reg("company_code", "IZN-AAAA-BBBB", "c3@demo.com"))));
  ok("kode salah ditolak", await code(reg("company_code", "IZN-ZZZZ-ZZZZ", "c4@demo.com")) === "invitation_invalid");
  await invite(hr, "company_code", "IZN-EXPD-0001", { hours: -1 });
  ok("kode kedaluwarsa ditolak", await code(reg("company_code", "IZN-EXPD-0001", "e@demo.com")) === "invitation_expired");
  await invite(hr, "company_code", "IZN-OFFF-0001", { max: 5 });
  await db.query("UPDATE invitations SET is_active=0 WHERE code_hash=?", [sha256Hex("IZN-OFFF-0001")]);
  ok("kode dinonaktifkan ditolak", await code(reg("company_code", "IZN-OFFF-0001", "o@demo.com")) === "invitation_inactive");
  await invite(hr, "company_code", "IZN-DUPL-0001", { max: 5 });
  ok("email yang sudah terdaftar ditolak", await code(reg("company_code", "IZN-DUPL-0001", "budi@demo.com")) === "email_taken");
  const [used] = await db.query<any[]>("SELECT used_count FROM invitations WHERE code_hash=?", [sha256Hex("IZN-DUPL-0001")]);
  ok("pendaftaran gagal tidak menghabiskan kuota (rollback)", used[0].used_count === 0, used);

  // --- balapan: 1 kode 1x pakai, 10 pendaftar bersamaan
  await invite(hr, "company_code", "IZN-RACE-0001", { max: 1 });
  const res = await Promise.all(Array.from({ length: 10 }, (_, i) => code(reg("company_code", "IZN-RACE-0001", `race${i}@demo.com`))));
  ok("kode digunakan bersamaan: hanya 1 berhasil", res.filter((x) => x === "ok").length === 1, res);
  const [rc] = await db.query<any[]>("SELECT used_count FROM invitations WHERE code_hash=?", [sha256Hex("IZN-RACE-0001")]);
  ok("used_count tidak melebihi batas", rc[0].used_count === 1, rc);
  // balapan: 1 kode 5x pakai, 12 pendaftar -> tepat 5
  await invite(hr, "company_code", "IZN-RACE-0005", { max: 5 });
  const res5 = await Promise.all(Array.from({ length: 12 }, (_, i) => code(reg("company_code", "IZN-RACE-0005", `r5_${i}@demo.com`))));
  ok("kode 5x pakai dengan 12 pendaftar: tepat 5 berhasil", res5.filter((x) => x === "ok").length === 5, res5);
  const [nums] = await db.query<any[]>("SELECT COUNT(*) n, COUNT(DISTINCT employee_number) d FROM profiles");
  ok("nomor karyawan unik walau pendaftaran bersamaan", nums[0].n === nums[0].d, nums);

  // --- akun nonaktif & guard DB
  await db.query("UPDATE profiles SET employment_status='inactive' WHERE email='budi@demo.com'");
  ok("akun nonaktif tidak bisa login", await code(authenticate("budi@demo.com", PW, "5.5.5.5")) === "inactive_account");
  const [aud] = await db.query<any[]>("SELECT COUNT(*) n FROM audit_logs WHERE metadata LIKE '%tok-%' OR metadata LIKE '%IZN-%' OR metadata REGEXP '[0-9a-f]{64}'");
  ok("audit log tidak memuat rahasia", aud[0].n === 0, aud);
  ok("audit log tidak bisa diubah", await db.query("UPDATE audit_logs SET action='x'").then(() => false, (e) => /audit_logs_append_only/.test(e.message)));
  ok("audit log tidak bisa dihapus", await db.query("DELETE FROM audit_logs").then(() => false, (e) => /audit_logs_append_only/.test(e.message)));
  console.log(`\n${pass}/${pass + fail} lulus`);
  await db.end();
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
