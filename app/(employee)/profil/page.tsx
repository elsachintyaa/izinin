import Link from "next/link";
import { ChevronRight, KeyRound, LogOut, Pencil, UserCog, HelpCircle, Briefcase, Building2, CalendarDays, IdCard, Mail, Phone } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { InfoRows } from "@/components/ui/info-rows";
import { PageHeader } from "@/components/ui/page-header";
import { requireEmployee } from "@/lib/auth/guards";
import { logoutAction } from "@/features/auth/actions";
import { formatDate } from "@/lib/format";

export default async function Profil() {
  const profile = await requireEmployee();
  const menu = [{ I: UserCog, l: "Ubah Profil", href: "/profil/edit", tile: "tile-soft-blue" }, { I: KeyRound, l: "Ubah Password", href: "/profil/edit", tile: "tile-soft-pink" }, { I: HelpCircle, l: "Pusat Bantuan", href: "#", tile: "tile-soft-blue" }];
  return (
    <div>
      <PageHeader title="Profil" />
      <div className="space-y-4 px-5">
        <section className="clay-card p-4">
          <div className="flex items-center gap-3 border-b border-line/70 pb-3">
            <Avatar name={profile.fullName} size={64} />
            <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold">{profile.fullName}</p><p className="text-[11px] text-ink-soft">{profile.jobTitle ?? "Karyawan"}</p></div>
            <Link href="/profil/edit" aria-label="Ubah profil" className="clay-pill flex h-9 w-9 items-center justify-center"><Pencil size={14} className="text-ink" /></Link>
          </div>
          <div className="pt-3">
            <InfoRows tone="tile-soft-pink" rows={[
              { Icon: IdCard, label: "ID Karyawan", value: profile.employeeNumber },
              { Icon: Building2, label: "Departemen", value: profile.departmentName ?? "—" },
              { Icon: Briefcase, label: "Jabatan", value: profile.jobTitle ?? "—" },
              { Icon: CalendarDays, label: "Tanggal Bergabung", value: formatDate(profile.hireDate) },
              { Icon: Mail, label: "Email", value: profile.email },
              { Icon: Phone, label: "No. Telepon", value: profile.phone ?? "—" },
            ]} />
          </div>
        </section>
        <section className="clay-card p-4">
          <h2 className="mb-2 text-[13px] font-semibold text-blue-deep">Informasi Akun</h2>
          <ul>
            {menu.map(({ I, l, href, tile }) => <li key={l} className="border-b border-line/70 last:border-0"><Link href={href} className="flex min-h-[52px] items-center gap-3 text-[12px]"><span className={`clay-tile ${tile} h-9 w-9 rounded-xl`}><I size={16} /></span><span className="flex-1">{l}</span><ChevronRight size={15} className="text-ink-soft" /></Link></li>)}
            <li><form action={logoutAction}><button type="submit" className="flex min-h-[52px] w-full items-center gap-3 text-left text-[12px] text-pink-deep"><span className="clay-tile tile-pink h-9 w-9 rounded-xl"><LogOut size={16} /></span>Logout</button></form></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
