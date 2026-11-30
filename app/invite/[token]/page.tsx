import { redirect } from "next/navigation";
import { AuthForm } from "@/features/auth/auth-form";
import { AuthShell } from "@/features/auth/auth-shell";
import { registerInviteAction } from "@/features/auth/actions";
import { checkInvitation } from "@/features/auth/service";

export default async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const check = await checkInvitation("email", token);
  if (!check.valid) redirect(`/invite/invalid?reason=${check.reason}`);
  return (
    <AuthShell title="Selamat datang!" subtitle={`Buat akun untuk bergabung dengan ${check.companyName}.`}>
      <AuthForm action={registerInviteAction} submit="Buat akun" hidden={{ token }}
        fields={[
          { name: "email", label: "Email", type: "email", defaultValue: check.invitedEmail ?? "", readOnly: true },
          { name: "fullName", label: "Nama lengkap", autoComplete: "name" },
          { name: "password", label: "Kata sandi", type: "password", placeholder: "Min. 8 karakter, huruf & angka", autoComplete: "new-password" },
          { name: "confirm", label: "Ulangi kata sandi", type: "password", autoComplete: "new-password" },
        ]} />
    </AuthShell>
  );
}
