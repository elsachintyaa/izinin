"use client";
import { startTransition, useActionState, useMemo, useState } from "react";
import { CalendarCheck, Plus, MoreHorizontal, Send, UploadCloud, Calendar } from "lucide-react";
import { submitLeaveAction, type LeaveFormState } from "./actions";
import { countLeaveDays } from "./duration";

type LeaveType = { id: string; name: string; requiresDocument: boolean };

const MAX_BYTES = 5 * 1024 * 1024;
const initial: LeaveFormState = {};

const tabIcon = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("cuti")) return CalendarCheck;
  if (n.includes("sakit")) return Plus;
  return MoreHorizontal;
};

export function LeaveForm({ types, holidays, countWeekends, minDate }: {
  types: LeaveType[]; holidays: string[]; countWeekends: boolean; minDate: string;
}) {
  const [state, formAction, pending] = useActionState(submitLeaveAction, initial);
  const [typeId, setTypeId] = useState(types.find((t) => t.name.toLowerCase() === "sakit")?.id ?? types[0].id);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");

  const type = types.find((t) => t.id === typeId) ?? types[0];
  const pink = type.name.toLowerCase().includes("cuti");
  const btn = pink ? "clay-btn-pink" : "clay-btn-blue";

  const days = useMemo(
    () => (start && end && end >= start ? countLeaveDays(start, end, holidays, countWeekends) : null),
    [start, end, holidays, countWeekends],
  );

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setFileError("");
    setFileName("");
    if (!f) return;
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["pdf", "jpg", "jpeg", "png"].includes(ext)) {
      setFileError("File harus PDF, JPG, atau PNG.");
      e.target.value = "";
    } else if (f.size > MAX_BYTES) {
      setFileError("Ukuran file maksimal 5 MB.");
      e.target.value = "";
    } else {
      setFileName(f.name);
    }
  }

  const fe = state.fieldErrors ?? {};

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5">
        {types.map((t) => {
          const Icon = tabIcon(t.name);
          const active = t.id === typeId;
          const isPink = t.name.toLowerCase().includes("cuti");
          const on = isPink ? "clay-btn-pink text-white" : "clay-btn-blue text-white";
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeId(t.id)}
              className={`flex min-h-[88px] flex-col items-center justify-center gap-1.5 rounded-[22px] px-1 text-center text-[11px] font-medium active:scale-[0.98] ${active ? on : "clay-card text-ink"}`}
            >
              <Icon size={22} className={active ? "" : isPink ? "text-pink-deep" : "text-blue-deep"} />
              {t.name}
            </button>
          );
        })}
      </div>

      <form
        className="clay-card mt-4 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data)); // memanggil aksi tanpa mengosongkan isian saat gagal
        }}
      >
        <input type="hidden" name="leaveTypeId" value={typeId} />
        <h2 className="text-[14px] font-semibold text-blue-deep">Formulir Pengajuan Izin {type.name}</h2>
        <p className="mb-3 text-[11px] text-ink-soft">Isi data di bawah ini dengan lengkap dan benar.</p>

        <div className="space-y-3.5">
          <div>
            <label className="label" htmlFor="startDate">Tanggal Mulai *</label>
            <div className="relative">
              <input id="startDate" name="startDate" required type="date" min={minDate} value={start} onChange={(e) => setStart(e.target.value)} className="field" />
              <Calendar size={16} className="pointer-events-none absolute right-3 top-3.5 text-ink-soft" />
            </div>
            {fe.startDate && <p className="mt-1 text-[11px] text-pink-deep">{fe.startDate}</p>}
          </div>

          <div>
            <label className="label" htmlFor="endDate">Tanggal Selesai *</label>
            <div className="relative">
              <input id="endDate" name="endDate" required type="date" min={start || minDate} value={end} onChange={(e) => setEnd(e.target.value)} className="field" />
              <Calendar size={16} className="pointer-events-none absolute right-3 top-3.5 text-ink-soft" />
            </div>
            {fe.endDate && <p className="mt-1 text-[11px] text-pink-deep">{fe.endDate}</p>}
          </div>

          <div>
            <label className="label" htmlFor="duration">Durasi</label>
            <input id="duration" readOnly tabIndex={-1} aria-live="polite" className="field opacity-80"
              value={days === null ? "Dihitung otomatis dari tanggal" : days === 0 ? "Tidak ada hari kerja" : `${days} hari kerja`} />
            <p className="mt-1 text-[10px] text-ink-soft">Akhir pekan dan hari libur perusahaan tidak dihitung.</p>
          </div>

          <div>
            <label className="label" htmlFor="reason">Keterangan / Alasan *</label>
            <textarea id="reason" name="reason" required minLength={5} maxLength={500} rows={4} value={reason}
              onChange={(e) => setReason(e.target.value)} placeholder="Jelaskan alasan izin Anda..." className="field resize-none" />
            <p className="mt-1 text-right text-[10px] text-ink-soft">{reason.length}/500</p>
            {fe.reason && <p className="text-[11px] text-pink-deep">{fe.reason}</p>}
          </div>

          <div>
            <label className="label" htmlFor="document">
              Upload Dokumen Pendukung{" "}
              <span className="font-normal text-ink-soft">{type.requiresDocument ? "(wajib)" : "(opsional)"}</span>
            </label>
            <label htmlFor="document" className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-blue bg-blue-pale/60 px-3 py-5 text-center text-[11px] text-ink-soft">
              <UploadCloud size={26} className={pink ? "text-pink-deep" : "text-blue-deep"} />
              {fileName || "Pilih file di sini"}
              <span className="text-[10px]">PDF, JPG, PNG (maks. 5MB)</span>
            </label>
            <input id="document" name="document" type="file" required={type.requiresDocument} accept=".pdf,.jpg,.jpeg,.png" onChange={onFile} className="sr-only" />
            {(fileError || fe.document) && <p className="mt-1 text-[11px] text-pink-deep">{fileError || fe.document}</p>}
          </div>

          {state.error && !state.fieldErrors?.document && (
            <p role="alert" className="rounded-xl bg-pink-pale px-3 py-2 text-[12px] text-pink-deep">{state.error}</p>
          )}

          <button type="submit" disabled={pending || !!fileError} className={`clay-btn ${btn} flex min-h-[52px] w-full items-center justify-center gap-2 text-[14px] disabled:opacity-60`}>
            <Send size={15} />
            {pending ? "Mengirim…" : "Kirim Pengajuan"}
          </button>
        </div>
      </form>
    </>
  );
}