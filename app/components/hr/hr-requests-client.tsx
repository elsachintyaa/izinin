"use client";

import { useMemo, useState } from "react";
import {
  Search,
  FileText,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  UserRound,
  Building2,
  ClipboardList,
  Paperclip,
  ExternalLink,
} from "lucide-react";

import { leaves, KIND_LABEL } from "@/lib/mock-data";

type Leave = (typeof leaves)[number];
type Filter = "all" | "pending" | "approved" | "rejected";
type Doc = { name: string; size: string; url?: string };

const filters: { label: string; value: Filter }[] = [
  { label: "Semua", value: "all" },
  { label: "Menunggu", value: "pending" },
  { label: "Disetujui", value: "approved" },
  { label: "Ditolak", value: "rejected" },
];

// Mengambil inisial nama karyawan dengan aman
const getInitials = (name: unknown): string => {
  const safeName = typeof name === "string" ? name.trim() : "";

  if (!safeName) return "??";

  return safeName
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

// Hanya izinkan tautan relatif atau https untuk bukti izin
const safeUrl = (url?: string) =>
  url && (url.startsWith("/") || url.startsWith("https://")) ? url : undefined;

// Warna status pengajuan
const getStatusStyle = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-amber-50 text-amber-600 border-amber-100";
    case "approved":
      return "bg-emerald-50 text-emerald-600 border-emerald-100";
    case "rejected":
      return "bg-rose-50 text-rose-500 border-rose-100";
    default:
      return "bg-slate-50 text-slate-500 border-slate-100";
  }
};

// Label status pengajuan
const getStatusLabel = (status: string) => {
  switch (status) {
    case "pending":
      return "Menunggu";
    case "approved":
      return "Disetujui";
    case "rejected":
      return "Ditolak";
    default:
      return status;
  }
};

export default function HrRequestsClient() {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);

  const total = leaves.length;
  const pending = leaves.filter((leave) => leave.status === "pending").length;
  const approved = leaves.filter((leave) => leave.status === "approved").length;
  const rejected = leaves.filter((leave) => leave.status === "rejected").length;

  // Pencarian dan filter pengajuan
  const filteredLeaves = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return leaves.filter((leave) => {
      const matchesFilter =
        activeFilter === "all" || leave.status === activeFilter;

      const matchesSearch = [
        leave.employee,
        leave.employeeNumber,
        leave.department,
        KIND_LABEL[leave.kind],
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(keyword)
      );

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  // Data statistik
  const stats = [
    { label: "Total Pengajuan", value: total, icon: FileText, color: "blue" },
    { label: "Menunggu", value: pending, icon: Clock3, color: "amber" },
    { label: "Disetujui", value: approved, icon: CheckCircle2, color: "green" },
    { label: "Ditolak", value: rejected, icon: XCircle, color: "rose" },
  ];

  const statStyles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-500",
  };

  // Bukti izin untuk pengajuan yang sedang dibuka
  const doc = selectedLeave?.document as Doc | undefined;
  const docUrl = safeUrl(doc?.url);
  const docIsImage = !!doc && /\.(png|jpe?g|webp)$/i.test(doc.name);

  return (
    <div className="min-h-screen w-full space-y-4 bg-[#F7F8FC] p-3 sm:p-5 lg:p-6">

      {/* HEADER */}
      <section>
        <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-slate-400">
          <span>/</span>
          <span className="text-blue-600">PENGAJUAN</span>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
          Pengajuan Izin
        </h1>

        <p className="mt-1.5 max-w-2xl text-xs leading-5 text-slate-500">
          Kelola dan pantau seluruh pengajuan perizinan karyawan.
          Periksa detail pengajuan untuk memastikan setiap permintaan
          diproses dengan tepat.
        </p>
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {stat.label}
                  </p>

                  <p className="mt-1.5 text-2xl font-bold text-slate-800">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${statStyles[stat.color]}`}
                >
                  <Icon size={18} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* REQUEST LIST */}
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">

        {/* LIST HEADER */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Daftar Pengajuan Karyawan
              </h2>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Periksa informasi dan status setiap pengajuan.
              </p>
            </div>

            {/* SEARCH */}
            <div className="relative w-full lg:max-w-[280px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau ID karyawan..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-[#FAFBFD] pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* FILTER */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => {
              const active = activeFilter === filter.value;

              const count =
                filter.value === "all"
                  ? total
                  : filter.value === "pending"
                    ? pending
                    : filter.value === "approved"
                      ? approved
                      : rejected;

              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveFilter(filter.value)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#3979E8] text-white shadow-sm shadow-blue-200"
                      : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {filter.label}

                  <span
                    className={`ml-1.5 ${
                      active ? "text-blue-100" : "text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFBFD]">
                <th className="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Karyawan
                </th>

                <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  ID Karyawan
                </th>

                <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Departemen
                </th>

                <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Jenis Izin
                </th>

                <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Periode
                </th>

                <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Status
                </th>

                <th className="px-4 py-2.5 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredLeaves.map((leave) => (
                <tr
                  key={leave.id}
                  className="transition hover:bg-slate-50/80"
                >
                  {/* EMPLOYEE */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF1FF] text-xs font-bold text-[#3979E8]">
                        {getInitials(leave.employee)}
                      </div>

                      <p className="text-[13px] font-semibold text-slate-700">
                        {leave.employee}
                      </p>
                    </div>
                  </td>

                  {/* EMPLOYEE NUMBER */}
                  <td className="px-3 py-2.5">
                    <span className="text-xs font-medium text-slate-600">
                      {leave.employeeNumber}
                    </span>
                  </td>

                  {/* DEPARTMENT */}
                  <td className="px-3 py-2.5">
                    <span className="text-xs text-slate-500">
                      {leave.department}
                    </span>
                  </td>

                  {/* TYPE */}
                  <td className="px-3 py-2.5">
                    <span className="text-xs font-medium text-slate-600">
                      {KIND_LABEL[leave.kind]}
                    </span>
                  </td>

                  {/* DATE */}
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays
                        size={13}
                        className="text-slate-400"
                      />
                      {leave.range}
                    </div>
                  </td>

                  {/* STATUS */}
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyle(
                        leave.status
                      )}`}
                    >
                      {getStatusLabel(leave.status)}
                    </span>
                  </td>

                  {/* ACTION */}
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedLeave(leave)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-600 transition hover:border-blue-200 hover:bg-blue-100"
                    >
                      <Eye size={13} />
                      Detail
                    </button>
                  </td>
                </tr>
              ))}

              {/* EMPTY STATE */}
              {filteredLeaves.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <FileText size={20} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      Pengajuan tidak ditemukan
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Coba ubah kata kunci atau filter pencarian.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}
        <div className="flex flex-col justify-between gap-1 border-t border-slate-100 px-4 py-2.5 sm:flex-row sm:items-center">
          <p className="text-[11px] text-slate-400">
            Menampilkan {filteredLeaves.length} dari {total} pengajuan
          </p>

          <p className="text-[11px] text-slate-400">
            Data pengajuan IZININ
          </p>
        </div>
      </section>

      {/* DETAIL MODAL */}
      {selectedLeave && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedLeave(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
            className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2
                  id="detail-title"
                  className="text-base font-bold text-slate-800"
                >
                  Detail Pengajuan Izin
                </h2>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  Informasi lengkap permintaan perizinan karyawan
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLeave(null)}
                aria-label="Tutup detail"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500 transition hover:bg-rose-50 hover:text-rose-500"
              >
                <X size={16} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="space-y-4 p-5">

              {/* EMPLOYEE PROFILE */}
              <div className="flex items-center gap-3 rounded-xl bg-[#F5F8FF] p-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCE9FF] text-base font-bold text-blue-600">
                  {getInitials(selectedLeave.employee)}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-800">
                    {selectedLeave.employee}
                  </h3>

                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {selectedLeave.employeeNumber} · {selectedLeave.department}
                  </p>
                </div>

                <div className="hidden sm:block">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyle(
                      selectedLeave.status
                    )}`}
                  >
                    {getStatusLabel(selectedLeave.status)}
                  </span>
                </div>
              </div>

              {/* REQUEST DETAILS */}
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <ClipboardList size={16} className="text-blue-500" />
                  Informasi Pengajuan
                </h3>

                <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 px-3.5">

                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FileText size={14} />
                      Jenis izin
                    </div>

                    <span className="text-right text-xs font-semibold text-slate-700">
                      {KIND_LABEL[selectedLeave.kind]}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={14} />
                      Periode izin
                    </div>

                    <span className="text-right text-xs font-semibold text-slate-700">
                      {selectedLeave.range}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Building2 size={14} />
                      Departemen
                    </div>

                    <span className="text-right text-xs font-semibold text-slate-700">
                      {selectedLeave.department}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <UserRound size={14} />
                      Nomor karyawan
                    </div>

                    <span className="text-right text-xs font-semibold text-slate-700">
                      {selectedLeave.employeeNumber}
                    </span>
                  </div>
                </div>
              </div>

              {/* BUKTI IZIN */}
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Paperclip size={16} className="text-blue-500" />
                  Bukti Izin
                </h3>

                {doc ? (
                  <div className="rounded-xl border border-slate-100 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                        <FileText size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-700">
                          {doc.name}
                        </p>

                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {doc.size}
                        </p>
                      </div>

                      {docUrl && (
                        <a
                          href={docUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-600 transition hover:bg-blue-100"
                        >
                          <ExternalLink size={13} />
                          Lihat
                        </a>
                      )}
                    </div>

                    {docUrl && docIsImage && (
                      <img
                        src={docUrl}
                        alt={`Bukti izin: ${doc.name}`}
                        className="mt-3 max-h-56 w-full rounded-lg border border-slate-100 object-contain"
                      />
                    )}

                    {!docUrl && (
                      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-4 text-slate-400">
                        Pratinjau berkas akan tersedia setelah unggah dokumen
                        tersambung ke penyimpanan.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 p-3 text-center">
                    <p className="text-xs text-slate-400">
                      Karyawan tidak melampirkan bukti izin.
                    </p>

                    {selectedLeave.kind === "sakit" && (
                      <p className="mt-1 text-[11px] text-amber-600">
                        Izin sakit tanpa bukti. Pertimbangkan meminta surat
                        keterangan dokter.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* STATUS */}
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="mb-2 text-xs font-semibold text-slate-600">
                  Status Pengajuan
                </p>

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyle(
                    selectedLeave.status
                  )}`}
                >
                  {getStatusLabel(selectedLeave.status)}
                </span>

                <p className="mt-2 text-[11px] leading-4 text-slate-400">
                  {selectedLeave.status === "pending"
                    ? "Pengajuan ini masih menunggu pemeriksaan dan keputusan dari HR."
                    : selectedLeave.status === "approved"
                      ? "Pengajuan ini telah disetujui."
                      : "Pengajuan ini telah ditolak."}
                </p>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-3">
              <button
                type="button"
                onClick={() => setSelectedLeave(null)}
                className="rounded-lg bg-[#3979E8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}