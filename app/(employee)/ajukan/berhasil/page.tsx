import Link from "next/link";
import { CalendarArt } from "@/components/illustrations/calendar-art";

export default function Berhasil() {
  return (
    <div className="flex min-h-[85vh] flex-col items-center justify-center px-8 text-center">
      <CalendarArt size={220} />
      <h1 className="mt-4 text-[24px] font-semibold">Terima Kasih</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">Pengajuanmu sudah terkirim dan menunggu persetujuan HR.</p>
      <Link href="/beranda" className="clay-btn clay-btn-blue mt-8 flex min-h-[50px] w-full items-center justify-center text-[14px]">Kembali ke Beranda</Link>
    </div>
  );
}
