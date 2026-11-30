import { CalendarCheck, Plus, MoreHorizontal } from "lucide-react";
import type { LeaveKind } from "@/lib/mock-data";

const MAP = {
  sakit: { tile: "tile-green", Icon: Plus },
  cuti: { tile: "tile-amber", Icon: CalendarCheck },
  lainnya: { tile: "tile-pink", Icon: MoreHorizontal },
} as const;

export function KindIcon({ kind, size = "md" }: { kind: LeaveKind; size?: "md" | "lg" }) {
  const { tile, Icon } = MAP[kind];
  return <span className={`clay-tile ${tile} ${size === "lg" ? "h-14 w-14 rounded-[20px]" : "h-11 w-11"}`}><Icon size={size === "lg" ? 26 : 20} strokeWidth={2.6} /></span>;
}
