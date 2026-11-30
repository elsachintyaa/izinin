import { AuthForm } from "@/features/auth/auth-form";
import { AuthShell } from "@/features/auth/auth-shell";
import { registerCodeAction } from "@/features/auth/actions";

export default function Register() {
  return (
    <AuthShell title="Daftar" subtitle="Masukkan kode perusahaan dari HR untuk bergabung sebagai karyawan.">
      <AuthForm action={registerCodeAction} submit="Daftar"
        fields={[
          { name: "code", label: "Kode perusahaan", placeholder: "IZN-XXXX-XXXX" },
          { name: "fullName", label: "Nama lengkap", autoComplete: "name" },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Kata sandi", type: "password", placeholder: "Min. 8 karakter, huruf & angka", autoComplete: "new-password" },
          { name: "confirm", label: "Ulangi kata sandi", type: "password", autoComplete: "new-password" },
        ]}
        footer={{ text: "Sudah punya akun?", href: "/login", link: "Masuk" }} />
    </AuthShell>
  );
}
