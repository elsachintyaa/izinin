import { BottomNav } from "@/components/layout/bottom-nav";
import { Backdrop } from "@/components/illustrations/backdrop";
import { requireEmployee } from "@/lib/auth/guards";

export default async function EmployeeLayout({ children }: { children: React.ReactNode }) {
  await requireEmployee();
  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <div className="page-bg mx-auto min-h-screen max-w-[430px] pb-28">
        <Backdrop variant="soft" />
        <div className="relative">{children}</div>
        <BottomNav />
      </div>
    </div>
  );
}
