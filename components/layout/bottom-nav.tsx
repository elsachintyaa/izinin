"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Plus, Clock, User, Bell } from "lucide-react";

const ITEMS = [
  { href: "/beranda", label: "Beranda", Icon: Home },
  { href: "/ajukan", label: "Ajukan", Icon: Plus },
  { href: "/riwayat", label: "Riwayat", Icon: Clock },
  { href: "/profil", label: "Profil", Icon: User },
];
const NOTIF = { href: "/notifikasi", label: "Notifikasi", Icon: Bell };

export function BottomNav() {
  const path = usePathname();
  const items = path.startsWith("/notifikasi") ? [...ITEMS.slice(0, 3), NOTIF] : ITEMS;
  return (
    <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-[430px] -translate-x-1/2 px-4 pb-3">
      <ul className="clay-nav flex items-center justify-around px-2 py-2">
        {items.map(({ href, label, Icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <li key={href}>
              <Link href={href} className={`flex min-h-[48px] min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] ${active ? "font-semibold text-pink-deep" : "text-ink-soft"}`}>
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${active ? "clay-tile tile-soft-pink" : ""}`}><Icon size={19} strokeWidth={active ? 2.6 : 2} /></span>{label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
