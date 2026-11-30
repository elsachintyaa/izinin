import Link from "next/link";
import { AuthShell } from "@/features/auth/auth-shell";

export default function RegisterSuccess() {
  return (
    <AuthShell title="Pendaftaran berhasil 🎉" subtitle="Akunmu sudah dibuat. Silakan masuk untuk mulai mengajukan izin.">
      <Link href="/login" className="clay-btn clay-btn-blue flex min-h-[50px] items-center justify-center text-[14px]">Masuk sekarang</Link>
    </AuthShell>
  );
}
