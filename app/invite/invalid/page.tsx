import Link from "next/link";
import { AuthShell } from "@/features/auth/auth-shell";

const TEXT: Record<string, string> = {
  expired: "Tautan undangan sudah kedaluwarsa. Minta HR mengirim undangan baru.",
  exhausted: "Undangan ini sudah dipakai.",
  inactive: "Undangan ini sudah dinonaktifkan atau sudah dipakai.",
};

export default async function InvalidInvite({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason = "" } = await searchParams;
  const key = reason.replace("invitation_", "");
  return (
    <AuthShell title="Undangan tidak berlaku" subtitle={TEXT[key] ?? "Tautan undangan tidak valid."}>
      <Link href="/login" className="clay-btn clay-btn-white flex min-h-[50px] items-center justify-center text-[14px]">Ke halaman masuk</Link>
    </AuthShell>
  );
}
