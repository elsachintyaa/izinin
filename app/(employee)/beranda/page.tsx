import Link from "next/link";
import { Bell, ChevronRight, IdCard, Building2, Briefcase, CalendarDays, CalendarPlus, History, UserRound } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Avatar } from "@/components/ui/avatar";
import { LeaveRow } from "@/components/ui/leave-row";
import { InfoRows } from "@/components/ui/info-rows";
import { leaves } from "@/lib/mock-data";
import { requireEmployee } from "@/lib/auth/guards";

import { formatDate } from "@/lib/format";

const SHORTCUTS = [
  { href: "/ajukan", label: "Ajukan Izin", Icon: CalendarPlus, tile: "tile-pink" },
  { href: "/riwayat", label: "Riwayat Izin", Icon: History, tile: "tile-blue" },
  { href: "/profil", label: "Profil", Icon: UserRound, tile: "tile-pink" },
];

export default async function Beranda() {
  const profile = await requireEmployee();
  const firstName = profile.fullName.split(" ")[0];
  return (
    <div className="px-5 pt-6">
      <header className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-3">
          <Link href="/notifikasi" aria-label="Notifikasi" className="clay-pill relative flex h-10 w-10 items-center justify-center"><Bell size={18} className="text-ink" /><i className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-pink-deep ring-2 ring-white" /></Link>
          <Avatar name={profile.fullName} size={40} />
        </div>
      </header>

      <h1 className="mt-6 text-[19px] font-semibold">Halo, {firstName}! 👋</h1>
      <p className="text-[11px] text-ink-soft">Semangat selalu untuk aktivitas hari ini.</p>

      <section className="clay-card mt-4 p-4">
        <Link href="/profil" className="flex items-center gap-3 border-b border-line/70 pb-3">
          <Avatar name={profile.fullName} size={56} />
          <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-semibold">{profile.fullName}</p><p className="text-[11px] text-ink-soft">{profile.jobTitle ?? "Karyawan"}</p></div>
          <ChevronRight size={18} className="text-ink-soft" />
        </Link>
        <div className="pt-3">
          <InfoRows rows={[
            { Icon: IdCard, label: "ID Karyawan", value: profile.employeeNumber },
            { Icon: Building2, label: "Departemen", value: profile.departmentName ?? "—" },
            { Icon: Briefcase, label: "Jabatan", value: profile.jobTitle ?? "—" },
            { Icon: CalendarDays, label: "Tanggal Bergabung", value: formatDate(profile.hireDate) },
          ]} />
        </div>
      </section>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {SHORTCUTS.map(({ href, label, Icon, tile }) => (
          <Link key={href} href={href} className="clay-card flex flex-col items-center gap-2 p-3 text-[11px] font-medium active:scale-[0.97]">
            <span className={`clay-tile ${tile} h-14 w-14 rounded-[20px]`}><Icon size={26} /></span>{label}
          </Link>
        ))}
      </div>

      <div className="mb-3 mt-6 flex items-center justify-between"><h2 className="text-[14px] font-semibold text-blue-deep">Status Izin Terbaru</h2><Link href="/riwayat" className="text-[11px] font-medium text-pink-deep">Lihat Semua</Link></div>
      <div className="space-y-3">{leaves.slice(0, 3).map((l) => <LeaveRow key={l.id} item={l} />)}</div>
    </div>
  );
}
