"use client";
import { useState } from "react";
import { Bell, CheckCircle2, Clock3, XCircle, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { notifications } from "@/lib/mock-data";

const ICON = { blue: "tile-blue", pink: "tile-pink", warn: "tile-amber" } as const;
const GLYPH = [CheckCircle2, Clock3, XCircle, Bell, ShieldCheck];

export default function Notifikasi() {
  const [f, setF] = useState<"all" | "izin" | "sistem">("all");
  const list = notifications.filter((n) => f === "all" || n.group === f);
  return (
    <div>
      <PageHeader title="Notifikasi" />
      <div className="grid grid-cols-3 gap-2 px-5">
        {([["all", "Semua"], ["izin", "Izin"], ["sistem", "Sistem"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={`min-h-[42px] rounded-full text-[12px] font-medium ${f === k ? "clay-pill-on" : "clay-pill"}`}>{l}</button>
        ))}
      </div>
      <ul className="mt-4 space-y-2.5 px-5">
        {list.map((n) => {
          const G = GLYPH[notifications.indexOf(n)] ?? Bell;
          return (
            <li key={n.id} className="flex items-start gap-3 clay-card p-3.5">
              <span className={`clay-tile h-11 w-11 rounded-full ${ICON[n.tone]}`}><G size={18} /></span>
              <div><p className="text-[12px] font-semibold">{n.title}</p><p className="text-[11px] text-ink-soft">{n.text}</p><p className="mt-1 text-[10px] text-ink-soft">{n.ago}</p></div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
