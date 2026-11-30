"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { homeFor } from "@/lib/auth/guards";
import { createSession, destroySession } from "@/lib/auth/session";
import { AuthFailure, authenticate, registerWithInvitation, type AuthError } from "./service";
import { loginSchema, registerCodeSchema, registerInviteSchema } from "./schemas";

export interface FormState { error?: string; fieldErrors?: Record<string, string> }

const MESSAGES: Record<AuthError, string> = {
  invalid_credentials: "Email atau kata sandi salah.",
  too_many_attempts: "Terlalu banyak percobaan. Coba lagi dalam beberapa menit.",
  inactive_account: "Akun tidak aktif. Hubungi HR.",
  invitation_invalid: "Kode atau tautan undangan tidak valid.",
  invitation_inactive: "Undangan ini sudah dinonaktifkan atau sudah dipakai.",
  invitation_expired: "Undangan sudah kedaluwarsa. Minta HR membuat yang baru.",
  invitation_exhausted: "Batas penggunaan kode sudah tercapai.",
  email_mismatch: "Email harus sama dengan email yang diundang.",
  email_taken: "Email ini sudah terdaftar.",
  company_inactive: "Perusahaan tidak aktif.",
};

function fieldErrors(e: ZodError): FormState {
  const out: Record<string, string> = {};
  for (const i of e.issues) out[String(i.path[0] ?? "form")] ??= i.message;
  return { error: "Periksa kembali isian Anda.", fieldErrors: out };
}
async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}
const fail = (e: unknown): FormState => {
  if (e instanceof AuthFailure) return { error: MESSAGES[e.code] };
  console.error(e);
  return { error: "Terjadi kesalahan di server. Coba lagi." };
};

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: MESSAGES.invalid_credentials };
  let role: "employee" | "hr";
  try {
    const r = await authenticate(parsed.data.email, parsed.data.password, await clientIp());
    await createSession(r.userId);
    role = r.role;
  } catch (e) { return fail(e); }
  redirect(homeFor(role));
}

export async function registerCodeAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerCodeSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  try {
    await registerWithInvitation({ kind: "company_code", secret: parsed.data.code, email: parsed.data.email, fullName: parsed.data.fullName, password: parsed.data.password });
  } catch (e) { return fail(e); }
  redirect("/register/success");
}

export async function registerInviteAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerInviteSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fieldErrors(parsed.error);
  try {
    await registerWithInvitation({ kind: "email", secret: parsed.data.token, email: parsed.data.email, fullName: parsed.data.fullName, password: parsed.data.password });
  } catch (e) { return fail(e); }
  redirect("/register/success");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
