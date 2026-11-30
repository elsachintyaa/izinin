import type { CSSProperties } from "react";
import Link from "next/link";
import {
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Info,
  AlertCircle,
} from "lucide-react";

import { requireHr } from "@/lib/auth/guards";
import { leaves, KIND_LABEL } from "@/lib/mock-data";

// Mengambil inisial nama dengan aman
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

// Warna dan label status (sama dengan halaman Pengajuan)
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

// Jeda animasi masuk per bagian
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

// Animasi halus: muncul bertahap, garis grafik tergambar, hormat pengaturan "kurangi gerakan"
const motionCss = `
@keyframes hrFadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes hrFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes hrDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.hr-in { animation: hrFadeUp .45s cubic-bezier(.22,.61,.36,1) both; animation-delay: var(--d, 0ms); }
.hr-fade { animation: hrFade .6s ease-out .75s both; }
.hr-draw { stroke-dasharray: 1; stroke-dashoffset: 0; animation: hrDraw 1.1s ease-out .25s both; }
@media (prefers-reduced-motion: reduce) {
  .hr-in, .hr-fade, .hr-draw { animation: none !important; }
}
`;

export default async function HrOverview() {
  const hr = await requireHr();

  const count = (status: string) =>
    leaves.filter((leave) => leave.status === status).length;

  const total = leaves.length;
  const pending = count("pending");
  const approved = count("approved");
  const rejected = count("rejected");

  const pct = (value: number) =>
    total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";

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

  // Data grafik (masih contoh)
  const chartData = [
    { month: "Jun", value: 12 },
    { month: "Jul", value: 18 },
    { month: "Agu", value: 15 },
    { month: "Sep", value: 25 },
    { month: "Okt", value: 22 },
    { month: "Nov", value: 32 },
  ];

  const axisMax = Math.max(
    4,
    Math.ceil(Math.max(...chartData.map((d) => d.value)) / 4) * 4
  );
  const X0 = 44;
  const X1 = 680;
  const Y_TOP = 36;
  const Y_BASE = 186;
  const stepX = (X1 - X0) / (chartData.length - 1);
  const points = chartData.map((d, i) => ({
    ...d,
    x: X0 + i * stepX,
    y: Y_BASE - (d.value / axisMax) * (Y_BASE - Y_TOP),
  }));
  const linePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const gridLines = [0, 1, 2, 3, 4].map((i) => ({
    y: Y_TOP + ((Y_BASE - Y_TOP) / 4) * i,
    label: axisMax - (axisMax / 4) * i,
  }));

  // Diagram status
  const pendingPct = total ? (pending / total) * 100 : 0;
  const approvedPct = total ? (approved / total) * 100 : 0;
  const donutStyle = {
    background: total
      ? `conic-gradient(#F4B85D 0% ${pendingPct}%, #54C5A0 ${pendingPct}% ${pendingPct + approvedPct}%, #F17F99 ${pendingPct + approvedPct}% 100%)`
      : "#EEF1F6",
  };
  const legend = [
    { label: "Menunggu", value: pending, color: "bg-amber-400" },
    { label: "Disetujui", value: approved, color: "bg-emerald-400" },
    { label: "Ditolak", value: rejected, color: "bg-rose-400" },
  ];

  const recentLeaves = leaves.slice(0, 5);
  const waitingLeaves = leaves
    .filter((leave) => leave.status === "pending")
    .slice(0, 3);
  const hrName = hr?.fullName ?? "Tim HR";
  const firstName = hrName.split(" ")[0];

  // Panduan singkat untuk HR
  const guidelines = [
    "Periksa bukti izin sebelum memutuskan, terutama untuk izin sakit.",
    "Penolakan wajib disertai alasan yang jelas agar karyawan paham.",
    "Keputusan bersifat final dan tidak bisa diubah setelah disimpan.",
  ];

  return (
    <main className="min-h-screen w-full min-w-0 space-y-4 bg-[#F7F8FC] p-3 sm:p-5 lg:p-6">
      <style>{motionCss}</style>

      {/* HEADER */}
      <section
        className="hr-in flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
        style={delay(0)}
      >
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
            Ringkasan Dashboard
          </h1>

          <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-500">
            Selamat datang kembali, {firstName}. Pantau aktivitas perizinan
            karyawan dari halaman ini.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 sm:self-auto">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF1FF] text-xs font-bold text-[#3979E8]">
            {getInitials(hrName)}
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">{hrName}</p>
            <p className="text-[11px] text-slate-400">Administrator HR</p>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="hr-in rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-colors duration-300 hover:border-blue-200"
              style={delay(60 + i * 60)}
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

      {/* ANALYTICS */}
      <section className="grid grid-cols-1 gap-3 xl:grid-cols-5">
        {/* TREND */}
        <div
          className="hr-in rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm xl:col-span-3"
          style={delay(300)}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Tren Pengajuan Izin
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Contoh aktivitas pengajuan dalam 6 bulan terakhir
              </p>
            </div>

            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-600">
              6 Bulan
            </span>
          </div>

          <div className="mt-4 w-full">
            <svg
              viewBox="0 0 720 224"
              className="h-auto w-full overflow-visible"
              role="img"
              aria-label="Grafik tren pengajuan izin enam bulan"
            >
              <defs>
                <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5089F5" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#5089F5" stopOpacity="0" />
                </linearGradient>
              </defs>

              {gridLines.map((g) => (
                <g key={g.y}>
                  <line
                    x1={X0}
                    y1={g.y}
                    x2={X1}
                    y2={g.y}
                    stroke="#EDF0F6"
                    strokeDasharray="4 5"
                  />
                  <text
                    x={X0 - 12}
                    y={g.y + 3.5}
                    textAnchor="end"
                    fill="#A0AABD"
                    fontSize="10"
                  >
                    {g.label}
                  </text>
                </g>
              ))}

              <polygon
                className="hr-fade"
                points={`${X0},${Y_BASE} ${linePoints} ${X1},${Y_BASE}`}
                fill="url(#trendFill)"
              />

              <polyline
                className="hr-draw"
                pathLength={1}
                points={linePoints}
                fill="none"
                stroke="#5089F5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.map((p) => (
                <g key={p.month} className="hr-fade">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="#5089F5"
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    x={p.x}
                    y={p.y - 11}
                    fill="#5089F5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {p.value}
                  </text>
                  <text
                    x={p.x}
                    y="212"
                    fill="#8793A8"
                    textAnchor="middle"
                    fontSize="10"
                  >
                    {p.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* STATUS */}
        <div
          className="hr-in rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm xl:col-span-2"
          style={delay(360)}
        >
          <h2 className="text-sm font-bold text-slate-800">
            Status Pengajuan
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Ringkasan status perizinan karyawan
          </p>

          <div className="mt-5 flex flex-col items-center justify-center gap-6 sm:flex-row sm:justify-around">
            <div
              className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
              style={donutStyle}
              role="img"
              aria-label={`Total ${total} pengajuan: ${pending} menunggu, ${approved} disetujui, ${rejected} ditolak`}
            >
              <div className="flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full bg-white">
                <span className="text-2xl font-bold text-slate-800">
                  {total}
                </span>
                <span className="text-[11px] text-slate-400">Total Izin</span>
              </div>
            </div>

            <div className="w-full max-w-[190px] space-y-3.5">
              {legend.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${item.color}`}
                      />
                      <span className="text-xs text-slate-500">
                        {item.label}
                      </span>
                    </div>

                    <span className="text-xs font-semibold text-slate-800">
                      {item.value}
                    </span>
                  </div>

                  <p className="ml-4 mt-0.5 text-[11px] text-slate-400">
                    {pct(item.value)}% dari total
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RECENT REQUESTS + INFO CARDS */}
      <section className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* TABLE */}
        <div
          className="hr-in min-w-0 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm"
          style={delay(420)}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Pengajuan Terbaru
              </h2>

              <p className="mt-0.5 text-[11px] text-slate-400">
                Pantau pengajuan izin yang masuk
              </p>
            </div>

            <Link
              href="/hr/pengajuan"
              className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-blue-600 transition-colors duration-200 hover:bg-blue-50"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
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
                  <th className="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentLeaves.map((leave) => (
                  <tr
                    key={leave.id}
                    className="transition-colors duration-200 hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF1FF] text-xs font-bold text-[#3979E8]">
                          {getInitials(leave.employee)}
                        </div>

                        <p className="text-[13px] font-semibold text-slate-700">
                          {leave.employee ?? "—"}
                        </p>
                      </div>
                    </td>

                    <td className="px-3 py-2.5">
                      <span className="text-xs font-medium text-slate-600">
                        {leave.employeeNumber ?? "—"}
                      </span>
                    </td>

                    <td className="px-3 py-2.5">
                      <span className="text-xs text-slate-500">
                        {leave.department ?? "—"}
                      </span>
                    </td>

                    <td className="px-3 py-2.5">
                      <span className="text-xs font-medium text-slate-600">
                        {KIND_LABEL[leave.kind]}
                      </span>
                    </td>

                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <CalendarDays size={13} className="text-slate-400" />
                        {leave.range}
                      </div>
                    </td>

                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyle(
                          leave.status
                        )}`}
                      >
                        {getStatusLabel(leave.status)}
                      </span>
                    </td>
                  </tr>
                ))}

                {recentLeaves.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center">
                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <FileText size={20} />
                      </div>

                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        Belum ada pengajuan
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Pengajuan izin akan muncul di sini.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-1 border-t border-slate-100 px-4 py-2.5 sm:flex-row sm:items-center">
            <p className="text-[11px] text-slate-400">
              Menampilkan {recentLeaves.length} dari {total} pengajuan
            </p>

            <p className="text-[11px] text-slate-400">Data pengajuan IZININ</p>
          </div>
        </div>

        {/* INFO CARDS */}
        <aside className="min-w-0 space-y-3">
          {/* INFORMASI HR */}
          <div
            className="hr-in rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
            style={delay(480)}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Info size={18} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Informasi HR
                </h2>
                <p className="text-[11px] text-slate-400">
                  Panduan memproses pengajuan
                </p>
              </div>
            </div>

            <ol className="mt-3.5 space-y-2.5">
              {guidelines.map((text, index) => (
                <li key={text} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-slate-500">
                    {index + 1}
                  </span>

                  <p className="text-xs leading-5 text-slate-500">{text}</p>
                </li>
              ))}
            </ol>

            <Link
              href="/hr/pengajuan"
              className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#3979E8] px-3 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-blue-700"
            >
              Periksa Pengajuan
            </Link>
          </div>

          {/* PERHATIAN */}
          <div
            className="hr-in rounded-xl border border-amber-100 bg-amber-50/60 p-4"
            style={delay(540)}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100/70 text-amber-600">
                <AlertCircle size={18} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-amber-800">Perhatian</h2>
                <p className="text-[11px] text-amber-700/70">
                  {pending > 0
                    ? `${pending} pengajuan menunggu keputusan`
                    : "Tidak ada yang menunggu"}
                </p>
              </div>
            </div>

            {pending > 0 ? (
              <>
                <p className="mt-3 text-xs leading-5 text-amber-800/80">
                  Periksa pengajuan yang masih berstatus menunggu agar tidak
                  ada permintaan izin yang terlewat.
                </p>

                <ul className="mt-3 space-y-1.5">
                  {waitingLeaves.map((leave) => (
                    <li
                      key={leave.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/70 px-2.5 py-1.5"
                    >
                      <span className="truncate text-xs font-semibold text-slate-700">
                        {leave.employee}
                      </span>

                      <span className="shrink-0 text-[11px] text-slate-500">
                        {KIND_LABEL[leave.kind].replace("Izin ", "")}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/hr/pengajuan"
                  className="mt-3 inline-block text-[11px] font-semibold text-amber-800 underline-offset-2 hover:underline"
                >
                  Lihat semua pengajuan
                </Link>
              </>
            ) : (
              <p className="mt-3 text-xs leading-5 text-amber-800/80">
                Semua pengajuan sudah diproses. Pengajuan baru akan muncul di
                sini begitu ada karyawan yang mengajukan izin.
              </p>
            )}
          </div>
        </aside>
      </section>

      <footer className="pb-1 pt-1 text-center text-[11px] text-slate-400">
        © {new Date().getFullYear()} IZININ · Human Resources Dashboard
      </footer>
    </main>
  );
}