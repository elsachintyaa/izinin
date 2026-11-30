import Link from "next/link";
import { KindIcon } from "./kind-icon";
import { StatusChip } from "./status-chip";
import { KIND_LABEL, type LeaveItem } from "@/lib/mock-data";

export function LeaveRow({ item }: { item: LeaveItem }) {
  return (
    <Link href={`/riwayat/${item.id}`} className="clay-card flex items-center gap-3 p-3.5 active:scale-[0.99]">
      <KindIcon kind={item.kind} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{KIND_LABEL[item.kind]}</p>
        <p className="text-[11px] text-ink-soft">{item.range}</p>
        {item.days > 0 && <p className="text-[11px] text-ink-soft">{item.days} hari</p>}
      </div>
      <StatusChip status={item.status} />
    </Link>
  );
}
