import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { KindIcon } from "@/components/ui/kind-icon";
import { StatusChip } from "@/components/ui/status-chip";
import { KIND_LABEL, leaves } from "@/lib/mock-data";

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = leaves.find((l) => l.id === id);
  if (!item) notFound();
  const rows = [
    ["Jenis Izin", KIND_LABEL[item.kind].replace("Izin ", "")], ["Tanggal Mulai", item.range.split(" – ")[0]],
    ["Tanggal Selesai", item.range.split(" – ")[1] ?? item.range], ["Durasi", `${item.days} hari`], ["Keterangan", item.reason],
  ];
  return (
    <div>
      <PageHeader title="Detail Izin" back="/riwayat" />
      <div className="space-y-4 px-5">
        <Card className="flex items-start gap-3">
          <KindIcon kind={item.kind} size="lg" />
          <div className="flex-1"><p className="text-[14px] font-semibold">{KIND_LABEL[item.kind]}</p><p className="text-[11px] text-ink-soft">{item.range}</p><p className="text-[11px] text-ink-soft">Durasi: {item.days} hari</p></div>
          <StatusChip status={item.status} />
        </Card>
        <Card>
          <h2 className="mb-2 text-[13px] font-semibold">Informasi Pengajuan</h2>
          <dl className="text-[12px]">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[110px_1fr] gap-2 border-b border-line py-2.5 last:border-0"><dt className="text-ink-soft">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>
        </Card>
        {item.document && (
          <Card>
            <h2 className="mb-2 text-[13px] font-semibold">Dokumen Pendukung</h2>
            <div className="flex items-center gap-3 rounded-2xl bg-blue-pale/60 p-3">
              <span className="clay-tile tile-pink h-10 w-10 rounded-xl"><FileText size={18} /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-[11px] font-medium">{item.document.name}</p><p className="text-[10px] text-ink-soft">{item.document.size}</p></div>
              <Download size={16} className="text-ink-soft" />
            </div>
          </Card>
        )}
        <Link href="/riwayat" className="clay-btn clay-btn-white flex min-h-[50px] items-center justify-center gap-2 text-[13px]"><ArrowLeft size={15} />Kembali</Link>
      </div>
    </div>
  );
}
