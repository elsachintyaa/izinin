import type { LucideIcon } from "lucide-react";

export function InfoRows({ rows, tone = "tile-soft-blue" }: { rows: { Icon: LucideIcon; label: string; value: string }[]; tone?: string }) {
  return (
    <dl className="space-y-3">
      {rows.map(({ Icon, label, value }) => (
        <div key={label} className="flex items-center gap-3">
          <span className={`clay-tile ${tone} h-10 w-10`}><Icon size={18} /></span>
          <div className="min-w-0"><dt className="text-[10px] text-ink-soft">{label}</dt><dd className="truncate text-[12px] font-medium">{value}</dd></div>
        </div>
      ))}
    </dl>
  );
}
