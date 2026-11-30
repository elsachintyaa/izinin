// Sementara, sampai dashboard HR jadi: buat kode perusahaan atau undangan email.
//   Kode:   npm run db:invite -- --uses 5 --days 7
//   Email:  npm run db:invite -- --email budi@contoh.com --days 3
// Rahasia ditampilkan SEKALI di sini; database hanya menyimpan hash-nya.
import { args, connect, newCode, newId, sha256, token } from "./_lib.mjs";

const a = args();
const days = Math.min(90, Math.max(1, Number(a.days ?? 7)));
const conn = await connect();
try {
  const [hr] = await conn.query(
    `SELECT p.id, p.company_id FROM profiles p JOIN companies c ON c.id = p.company_id
      WHERE p.role = 'hr' AND p.employment_status = 'active' AND c.company_code = ? ORDER BY p.created_at LIMIT 1`, [a.company ?? "demo-izinin"]);
  if (!hr[0]) throw new Error("Belum ada HR. Jalankan dulu: npm run db:hr");
  const id = newId();
  const expires = new Date(Date.now() + days * 86400000);
  if (a.email) {
    const email = String(a.email).trim().toLowerCase(); const t = token();
    await conn.query("INSERT INTO invitations (id, company_id, invitation_type, invited_email, token_hash, created_by, expires_at, max_uses) VALUES (?, ?, 'email', ?, ?, ?, ?, 1)", [id, hr[0].company_id, email, sha256(t), hr[0].id, expires]);
    console.log(`Tautan undangan (berlaku ${days} hari, sekali pakai):\n${process.env.APP_URL ?? "http://localhost:3000"}/invite/${t}`);
  } else {
    const uses = Math.min(1000, Math.max(1, Number(a.uses ?? 5))); const code = newCode();
    await conn.query("INSERT INTO invitations (id, company_id, invitation_type, code_hash, created_by, expires_at, max_uses) VALUES (?, ?, 'company_code', ?, ?, ?, ?)", [id, hr[0].company_id, sha256(code), hr[0].id, expires, uses]);
    console.log(`Kode perusahaan: ${code}\nBerlaku ${days} hari, maksimal ${uses} pemakaian. Simpan sekarang; tidak bisa dilihat lagi.`);
  }
  await conn.query("INSERT INTO audit_logs (company_id, actor_id, action, entity_type, entity_id, metadata) VALUES (?, ?, 'invitation.created', 'invitation', ?, ?)",
    [hr[0].company_id, hr[0].id, id, JSON.stringify({ type: a.email ? "email" : "company_code" })]);
} catch (e) { console.error("Gagal:", e.message); process.exitCode = 1; }
finally { await conn.end(); }
