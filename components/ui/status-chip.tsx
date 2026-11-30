import type { LeaveStatus } from "@/lib/mock-data";
import { STATUS_LABEL } from "@/lib/mock-data";

const STYLE: Record<LeaveStatus, string> = {
  approved: "bg-[#E3F2FE] text-[#4A9AD8]",
  pending: "bg-[#FFEBD2] text-[#E0913F]",
  rejected: "bg-[#FFE0E8] text-[#EE6A8F]",
  cancelled: "bg-line text-ink-soft",
};

export function StatusChip({ status }: { status: LeaveStatus }) {
  return <span className={`clay-chip ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}
