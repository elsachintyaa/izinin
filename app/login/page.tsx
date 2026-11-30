import { redirect } from "next/navigation";
import { AuthForm } from "@/features/auth/auth-form";
import { AuthShell } from "@/features/auth/auth-shell";
import { loginAction } from "@/features/auth/actions";
import { getSessionUser } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/guards";

export default async function Login() {
  const user = await getSessionUser();
  if (user) redirect(homeFor(user.role));
  return (
    <AuthShell title="Masuk" subtitle="Gunakan akun yang terdaftar melalui undangan.">
      <AuthForm action={loginAction} submit="Masuk"
        fields={[
          { name: "email", label: "Email", type: "email", placeholder: "nama@perusahaan.com", autoComplete: "email" },
          { name: "password", label: "Kata sandi", type: "password", placeholder: "••••••••", autoComplete: "current-password" },
        ]}
        footer={{ text: "Punya kode perusahaan?", href: "/register", link: "Daftar" }} />
    </AuthShell>
  );
}
