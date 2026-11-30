"use client";
import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { LeaveRow } from "@/components/ui/leave-row";
import { leaves, type LeaveKind } from "@/lib/mock-data";

const FILTERS: { key: "all" | LeaveKind; label: string }[] = [
  { key: "all", label: "Semua" }, { key: "cuti", label: "Cuti" }, { key: "sakit", label: "Sakit" }, { key: "lainnya", label: "Lainnya" },
];

export default function Riwayat() {
  const [f, setF] = useState<"all" | LeaveKind>("all");
  const list = leaves.filter((l) => f === "all" || l.kind === f);
  return (
    <div>
      <PageHeader title="Riwayat Izin" />
      <div className="flex gap-2 px-5">
        {FILTERS.map(({ key, label }) => (
          <button key={key} onClick={() => setF(key)} className={`min-h-[42px] flex-1 rounded-full text-[12px] font-medium ${f === key ? "clay-pill-on" : "clay-pill"}`}>{label}</button>
        ))}
      </div>
      <div className="mt-4 space-y-2.5 px-5">
        {list.length === 0 ? <p className="py-12 text-center text-[12px] text-ink-soft">Belum ada pengajuan untuk kategori ini.</p> : list.map((l) => <LeaveRow key={l.id} item={l} />)}
      </div>
    </div>
  );
}
