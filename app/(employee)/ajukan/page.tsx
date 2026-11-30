
import { requireEmployee } from "@/lib/auth/guards";
import { getLeaveFormData } from "@/features/leave-requests/service";
import { LeaveForm } from "@/features/leave-requests/leave-form";
import { PageHeader } from "@/components/ui/page-header";

export default async function Ajukan() {
  const user = await requireEmployee();
  const data = await getLeaveFormData(user.companyId);

  return (
    <div>
      <PageHeader title="Ajukan Izin" />
      <div className="px-5">
        <LeaveForm
          types={data.types}
          holidays={data.holidays}
          countWeekends={data.countWeekends}
          minDate={data.minDate}
        />
      </div>
    </div>
  );
}
