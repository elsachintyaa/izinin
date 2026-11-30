import { requireHr } from "@/lib/auth/guards";
import HrRequestsClient from "@/app/components/hr/hr-requests-client";

export default async function HrRequests() {
  await requireHr();

  return <HrRequestsClient />;
}