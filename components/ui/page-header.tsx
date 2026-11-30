import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({ title, back = "/beranda", right }: { title: string; back?: string; right?: React.ReactNode }) {
  return (
    <header className="relative flex items-center gap-3 px-5 pb-3 pt-6">
      <Link href={back} aria-label="Kembali" className="clay-pill flex h-10 w-10 items-center justify-center"><ArrowLeft size={18} className="text-ink" /></Link>
      <h1 className="flex-1 text-[17px] font-semibold text-blue-deep">{title}</h1>
      {right}
    </header>
  );
}
