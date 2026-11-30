// Membuat akun HR (proses admin tepercaya, di luar pendaftaran publik).
// Pakai:  npm run db:hr -- hr@perusahaan.com "Nama HR" [--company demo-izinin]
import bcrypt from "bcryptjs";
import { askHidden, args, connect, newId } from "./_lib.mjs";

const a = args();
const [email, fullName] = [String(a._[0] ?? "").trim().toLowerCase(), String(a._[1] ?? "").trim()];
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || fullName.length < 2) {
  console.error('Pakai: npm run db:hr -- email@contoh.com "Nama HR" [--company demo-izinin]'); process.exit(1);
}
const password = process.env.HR_PASSWORD ?? await askHidden("Kata sandi (min. 8, huruf & angka): ");
if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
  console.error("Kata sandi tidak memenuhi syarat."); process.exit(1);
}
const conn = await connect();
try {
  await conn.beginTransaction();
  const [c] = await conn.query("SELECT id FROM companies WHERE company_code = ? AND is_active = 1 FOR UPDATE", [a.company ?? "demo-izinin"]);
  if (!c[0]) throw new Error("Perusahaan tidak ditemukan. Sudah impor 02_seed.sql?");
  const [dup] = await conn.query("SELECT 1 FROM users WHERE email = ?", [email]);
  if (dup.length) throw new Error("Email sudah terdaftar.");
  const [n] = await conn.query("SELECT next_employee_no FROM companies WHERE id = ?", [c[0].id]);
  await conn.query("UPDATE companies SET next_employee_no = next_employee_no + 1 WHERE id = ?", [c[0].id]);
  const id = newId();
  await conn.query("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)", [id, email, await bcrypt.hash(password, 12)]);
  await conn.query("INSERT INTO profiles (id, company_id, employee_number, full_name, email, role) VALUES (?, ?, ?, ?, ?, 'hr')",
    [id, c[0].id, `EMP-${String(n[0].next_employee_no).padStart(4, "0")}`, fullName, email]);
  await conn.query("INSERT INTO audit_logs (company_id, actor_id, action, entity_type, entity_id, metadata) VALUES (?, ?, 'hr.provisioned', 'profile', ?, '{}')", [c[0].id, id, id]);
  await conn.commit();
  console.log(`Akun HR dibuat: ${email}`);
} catch (e) { await conn.rollback(); console.error("Gagal:", e.message); process.exitCode = 1; }
finally { await conn.end(); }
