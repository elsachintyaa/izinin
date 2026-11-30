
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Users,
  MailPlus,
  Settings,
  BarChart3,
  LogOut,
} from "lucide-react";

import { Logo } from "@/components/ui/logo";
import { requireHr } from "@/lib/auth/guards";

const NAV = [
  {
    href: "/hr",
    label: "Ringkasan",
    Icon: LayoutDashboard,
  },
  {
    href: "/hr/pengajuan",
    label: "Pengajuan",
    Icon: FileText,
  },
  {
    href: "/hr/karyawan",
    label: "Karyawan",
    Icon: Users,
  },
  {
    href: "/hr/undangan",
    label: "Undangan",
    Icon: MailPlus,
  },
  {
    href: "/hr",
    label: "Laporan",
    Icon: BarChart3,
  },
  {
    href: "/hr",
    label: "Pengaturan",
    Icon: Settings,
  },
];

export default async function HrLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireHr();

  return (
    <div className="min-h-screen bg-[#F7F8FC] md:flex">

      {/* SIDEBAR DESKTOP */}
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r border-slate-200/80 bg-white px-5 py-7 md:flex">

        {/* LOGO */}
        <div className="mb-10 px-2">
          <Logo />
        </div>

        {/* NAVIGATION LABEL */}
        <div className="mb-3 px-3">
          <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-slate-400">
            Menu Utama
          </p>
        </div>

        {/* NAVIGATION */}
        <nav className="flex flex-1 flex-col gap-1.5">
          {NAV.map(({ href, label, Icon }, index) => (
            <Link
              key={label}
              href={href}
              className={`group flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-all duration-200 ${
                index === 0
                  ? "bg-[#EDF3FF] text-[#3979E8]"
                  : "text-slate-500 hover:bg-slate-50 hover:text-[#3979E8]"
              }`}
            >
              <Icon
                size={18}
                strokeWidth={index === 0 ? 2.3 : 1.8}
                className={
                  index === 0
                    ? "text-[#3979E8]"
                    : "text-slate-400 group-hover:text-[#3979E8]"
                }
              />

              <span>{label}</span>

              {index === 0 && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#3979E8]" />
              )}
            </Link>
          ))}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="border-t border-slate-100 pt-5">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[13px] font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-500"
          >
            <LogOut size={18} strokeWidth={1.8} />
            Keluar
          </Link>

          <p className="mt-5 px-3 text-[10px] text-slate-400">
            © {new Date().getFullYear()} IZININ
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* MOBILE HEADER */}
        <header className="flex items-center justify-between border-b border-slate-200/80 bg-white px-5 py-4 md:hidden">
          <Logo />

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDF3FF] text-xs font-bold text-[#3979E8]">
            HR
          </div>
        </header>

        {/* MOBILE NAVIGATION */}
        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200/80 bg-white px-4 py-3 md:hidden">
          {NAV.map(({ href, label, Icon }, index) => (
            <Link
              key={label}
              href={href}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                index === 0
                  ? "bg-[#EDF3FF] text-[#3979E8]"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>

        {/* PAGE CONTENT */}
        <div className="min-w-0 w-full flex-1">
          {children}
        </div>

      </div>
    </div>
  );
}
