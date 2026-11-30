import { cache } from "react";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { db } from "@/lib/db";
import { randomToken, sha256Hex } from "@/lib/security";

export const SESSION_COOKIE = "izinin_session";
const SESSION_DAYS = 7;

export interface SessionUser {
  id: string; companyId: string; companyName: string; fullName: string; email: string; role: "employee" | "hr";
  employeeNumber: string; phone: string | null; jobTitle: string | null; hireDate: Date | null; departmentName: string | null;
}

export async function createSession(userId: string) {
  const token = randomToken(32);
  await db.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))", [sha256Hex(token), userId, SESSION_DAYS]);
  db.query("DELETE FROM sessions WHERE expires_at < NOW()").catch(() => {}); // bersihkan sesi kedaluwarsa
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86400,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.query("DELETE FROM sessions WHERE token_hash = ?", [sha256Hex(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Satu query per request (di-cache). Akun/perusahaan nonaktif otomatis dianggap tidak login. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT p.id, p.company_id, c.name AS company_name, p.full_name, p.email, p.role, p.employee_number, p.phone,
            p.job_title, p.hire_date, d.name AS department_name
       FROM sessions s
       JOIN profiles p ON p.id = s.user_id
       JOIN companies c ON c.id = p.company_id
  LEFT JOIN departments d ON d.id = p.department_id
      WHERE s.token_hash = ? AND s.expires_at > NOW() AND p.employment_status = 'active' AND c.is_active = 1`,
    [sha256Hex(token)],
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id, companyId: r.company_id, companyName: r.company_name, fullName: r.full_name, email: r.email, role: r.role,
    employeeNumber: r.employee_number, phone: r.phone, jobTitle: r.job_title, hireDate: r.hire_date, departmentName: r.department_name,
  };
});
