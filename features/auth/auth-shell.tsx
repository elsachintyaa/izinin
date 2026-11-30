import { Logo } from "@/components/ui/logo";
import { Backdrop } from "@/components/illustrations/backdrop";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eef2f7]">
      <main className="page-bg mx-auto min-h-screen max-w-[430px] px-6 pb-10 pt-16">
        <Backdrop variant="soft" />
        <div className="relative">
          <Logo size={52} />
          <div className="clay-card mt-6 p-5">
            <h1 className="text-[18px] font-semibold">{title}</h1>
            <p className="mb-5 text-[12px] text-ink-soft">{subtitle}</p>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
