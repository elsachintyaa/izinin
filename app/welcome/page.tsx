import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Backdrop } from "@/components/illustrations/backdrop";
import { CalendarArt } from "@/components/illustrations/calendar-art";

export default function Welcome() {
  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <main className="page-bg mx-auto flex min-h-screen max-w-[430px] flex-col items-center justify-between px-8 pb-10 pt-20 text-center">
        <Backdrop />
        <div className="relative flex flex-col items-center gap-5">
          <Logo size={72} />
          <p className="text-[13px] leading-relaxed text-blue-deep">Ajukan izin, tetap produktif.<br />Langkah kecil untuk tujuan besar.</p>
          <CalendarArt size={230} />
        </div>
        <div className="relative w-full">
          <Link href="/login" className="clay-btn clay-btn-blue flex min-h-[54px] w-full items-center justify-center gap-2 text-[15px]">Mulai <ArrowRight size={17} /></Link>
          <div className="mt-5 flex justify-center gap-1.5"><i className="h-2 w-2 rounded-full bg-blue-deep" /><i className="h-2 w-2 rounded-full bg-pink" /><i className="h-2 w-2 rounded-full bg-pink" /></div>
        </div>
      </main>
    </div>
  );
}
