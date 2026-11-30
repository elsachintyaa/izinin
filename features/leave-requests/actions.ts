"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireEmployee } from "@/lib/auth/guards";
import { DocumentError, removeLeaveDocument, saveLeaveDocument } from "@/lib/leave-docs";
import { LeaveError, createLeaveRequest, type LeaveErrorCode } from "./service";

export interface LeaveFormState {
  error?: string;
  fieldErrors?: Record<string, string>;
}

const LEAVE_MESSAGES: Record<LeaveErrorCode, string> = {
  invalid_leave_type: "Jenis izin tidak valid.",
  invalid_dates: "Tanggal tidak valid. Tanggal selesai tidak boleh sebelum tanggal mulai.",
  start_too_old: "Tanggal mulai terlalu lampau (maksimal 30 hari ke belakang).",
  range_too_long: "Rentang izin maksimal 90 hari.",
  invalid_reason: "Alasan harus 5 sampai 500 karakter.",
  document_required: "Jenis izin ini wajib melampirkan bukti.",
  no_working_days: "Rentang tanggal itu tidak berisi hari kerja (akhir pekan atau hari libur).",
  overlapping_request: "Tanggal ini bertabrakan dengan pengajuan lain yang masih menunggu atau sudah disetujui.",
  too_many_pending: "Anda punya terlalu banyak pengajuan yang masih menunggu (maksimal 10).",
};
const DOC_MESSAGES = {
  empty: "File bukti kosong.",
  too_large: "Ukuran file bukti maksimal 5 MB.",
  bad_type: "Bukti harus berupa PDF, JPG, atau PNG yang valid.",
};

const iso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid");
const schema = z.object({
  leaveTypeId: z.string().uuid("Pilih jenis izin"),
  startDate: iso,
  endDate: iso,
  reason: z.string().trim().min(5, "Alasan minimal 5 karakter").max(500, "Alasan maksimal 500 karakter"),
});

export async function submitLeaveAction(_: LeaveFormState, form: FormData): Promise<LeaveFormState> {
  const user = await requireEmployee(); // identitas dan perusahaan selalu dari sesi, bukan dari form

  const parsed = schema.safeParse({
    leaveTypeId: form.get("leaveTypeId"),
    startDate: form.get("startDate"),
    endDate: form.get("endDate"),
    reason: form.get("reason"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Periksa kembali isian Anda.", fieldErrors };
  }

  let documentPath: string | null = null;
  const file = form.get("document");
  if (file instanceof File && file.size > 0) {
    try {
      documentPath = await saveLeaveDocument(user.id, file);
    } catch (e) {
      if (e instanceof DocumentError) return { error: DOC_MESSAGES[e.code], fieldErrors: { document: DOC_MESSAGES[e.code] } };
      console.error(e);
      return { error: "Gagal menyimpan file bukti. Coba lagi." };
    }
  }

  try {
    await createLeaveRequest({
      companyId: user.companyId,
      employeeId: user.id,
      employeeName: user.fullName,
      leaveTypeId: parsed.data.leaveTypeId,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
      reason: parsed.data.reason,
      documentPath,
    });
  } catch (e) {
    if (documentPath) await removeLeaveDocument(documentPath).catch(() => {}); // jangan tinggalkan file yatim
    if (e instanceof LeaveError) return { error: LEAVE_MESSAGES[e.code] };
    console.error(e);
    return { error: "Terjadi kesalahan di server. Coba lagi." };
  }

  redirect("/ajukan/berhasil");
}