import type { RowDataPacket } from "mysql2/promise";
import { db, tx } from "@/lib/db";
import { newId } from "@/lib/security";
import { countLeaveDays } from "./duration";

export type LeaveErrorCode =
  | "invalid_leave_type" | "invalid_dates" | "start_too_old" | "range_too_long" | "invalid_reason"
  | "document_required" | "no_working_days" | "overlapping_request" | "too_many_pending";

export class LeaveError extends Error {
  constructor(public code: LeaveErrorCode) {
    super(code);
  }
}

const DAY = 86400000;
const toUtc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const validIso = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUtc(s).getTime()) && toUtc(s).toISOString().slice(0, 10) === s;
const parseJson = <T,>(v: unknown, fallback: T): T => {
  if (v === null || v === undefined) return fallback;
  if (typeof v === "string") {
    try { return JSON.parse(v) as T; } catch { return fallback; }
  }
  return v as T;
};

/** Data untuk form: jenis izin aktif, hari libur, dan aturan hitung akhir pekan. */
export async function getLeaveFormData(companyId: string) {
  const [types] = await db.query<RowDataPacket[]>(
    `SELECT id, name, requires_document FROM leave_types WHERE company_id = ? AND is_active = 1
      ORDER BY FIELD(name, 'Cuti', 'Sakit', 'Keperluan Lainnya'), name`, [companyId]);
  const [hol] = await db.query<RowDataPacket[]>(
    `SELECT holiday_date FROM company_holidays WHERE company_id = ?
        AND holiday_date >= DATE_SUB(UTC_DATE(), INTERVAL 31 DAY) AND holiday_date <= DATE_ADD(UTC_DATE(), INTERVAL 400 DAY)`, [companyId]);
  const [cmp] = await db.query<RowDataPacket[]>("SELECT settings FROM companies WHERE id = ?", [companyId]);
  const settings = parseJson<{ count_weekends?: boolean }>(cmp[0]?.settings, {});
  const today = new Date();
  return {
    types: types.map((t) => ({ id: t.id as string, name: t.name as string, requiresDocument: !!t.requires_document })),
    holidays: hol.map((h) => new Date(h.holiday_date).toISOString().slice(0, 10)),
    countWeekends: settings.count_weekends === true,
    minDate: new Date(today.getTime() - 30 * DAY).toISOString().slice(0, 10),
  };
}

export interface CreateLeaveInput {
  companyId: string;
  employeeId: string;
  employeeName: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  reason: string;
  documentPath: string | null;
}

export async function createLeaveRequest(i: CreateLeaveInput) {
  const reason = i.reason.trim();
  if (reason.length < 5 || reason.length > 500) throw new LeaveError("invalid_reason");
  if (!validIso(i.startDate) || !validIso(i.endDate) || i.endDate < i.startDate) throw new LeaveError("invalid_dates");

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = toUtc(i.startDate);
  const end = toUtc(i.endDate);
  if (start.getTime() < today.getTime() - 30 * DAY) throw new LeaveError("start_too_old");
  if ((end.getTime() - start.getTime()) / DAY > 90) throw new LeaveError("range_too_long");

  return tx(async (conn) => {
    // Kunci baris perusahaan: pengajuan diproses satu per satu, nomor pengajuan tidak bentrok
    const [cmp] = await conn.query<RowDataPacket[]>(
      "SELECT settings, next_request_no FROM companies WHERE id = ? AND is_active = 1 FOR UPDATE", [i.companyId]);
    if (!cmp[0]) throw new LeaveError("invalid_leave_type");

    const [types] = await conn.query<RowDataPacket[]>(
      "SELECT id, name, requires_document FROM leave_types WHERE id = ? AND company_id = ? AND is_active = 1", [i.leaveTypeId, i.companyId]);
    const type = types[0];
    if (!type) throw new LeaveError("invalid_leave_type");
    if (type.requires_document && !i.documentPath) throw new LeaveError("document_required");

    const [hol] = await conn.query<RowDataPacket[]>(
      "SELECT holiday_date FROM company_holidays WHERE company_id = ? AND holiday_date BETWEEN ? AND ?", [i.companyId, i.startDate, i.endDate]);
    const holidays = hol.map((h) => new Date(h.holiday_date).toISOString().slice(0, 10));
    const settings = parseJson<{ count_weekends?: boolean }>(cmp[0].settings, {});
    const days = countLeaveDays(i.startDate, i.endDate, holidays, settings.count_weekends === true);
    if (days < 1) throw new LeaveError("no_working_days");

    const [overlap] = await conn.query<RowDataPacket[]>(
      `SELECT 1 FROM leave_requests WHERE employee_id = ? AND status IN ('pending', 'approved')
          AND start_date <= ? AND end_date >= ? LIMIT 1`, [i.employeeId, i.endDate, i.startDate]);
    if (overlap.length) throw new LeaveError("overlapping_request");

    const [pend] = await conn.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS n FROM leave_requests WHERE employee_id = ? AND status = 'pending'", [i.employeeId]);
    if (Number(pend[0].n) >= 10) throw new LeaveError("too_many_pending");

    const id = newId();
    const ym = new Date().toISOString().slice(0, 7).replace("-", "");
    const requestNumber = `IZN-${ym}-${String(cmp[0].next_request_no).padStart(5, "0")}`;
    await conn.query("UPDATE companies SET next_request_no = next_request_no + 1 WHERE id = ?", [i.companyId]);

    await conn.query(
      `INSERT INTO leave_requests (id, company_id, request_number, employee_id, leave_type_id, start_date, end_date, duration_days, reason, document_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, i.companyId, requestNumber, i.employeeId, i.leaveTypeId, i.startDate, i.endDate, days, reason, i.documentPath]);

    // Beri tahu semua HR aktif di perusahaan ini
    await conn.query(
      `INSERT INTO notifications (id, company_id, recipient_id, leave_request_id, title, message, type)
       SELECT UUID(), ?, p.id, ?, 'Pengajuan izin baru', ?, 'leave_submitted'
         FROM profiles p WHERE p.company_id = ? AND p.role = 'hr' AND p.employment_status = 'active'`,
      [i.companyId, id, `${i.employeeName} mengajukan ${type.name} (${days} hari kerja).`.slice(0, 500), i.companyId]);

    await conn.query(
      "INSERT INTO audit_logs (company_id, actor_id, action, entity_type, entity_id, metadata) VALUES (?, ?, 'leave.submitted', 'leave_request', ?, ?)",
      [i.companyId, i.employeeId, id, JSON.stringify({ leave_type: type.name, days, has_document: !!i.documentPath })]);

    return { id, requestNumber, durationDays: days };
  });
}