import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Format email tidak valid");
// bcrypt hanya membaca 72 byte pertama, jadi batasnya 72.
const password = z.string().min(8, "Kata sandi minimal 8 karakter").max(72, "Kata sandi maksimal 72 karakter")
  .regex(/[A-Za-z]/, "Kata sandi harus memuat huruf").regex(/[0-9]/, "Kata sandi harus memuat angka");
const fullName = z.string().trim().min(2, "Nama minimal 2 karakter").max(120);

export const loginSchema = z.object({ email, password: z.string().min(1).max(72) });
export const registerBase = z.object({ fullName, password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Konfirmasi kata sandi tidak sama" });
export const registerCodeSchema = z.object({ code: z.string().trim().min(6).max(40), email, fullName, password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Konfirmasi kata sandi tidak sama" });
export const registerInviteSchema = z.object({ token: z.string().min(20).max(200), email, fullName, password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Konfirmasi kata sandi tidak sama" });
