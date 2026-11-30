const DAY = 86400000;
const toUtc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** Menghitung durasi izin: hanya hari kerja, kecuali countWeekends aktif. Hari libur perusahaan tidak dihitung. */
export function countLeaveDays(start: string, end: string, holidays: string[], countWeekends: boolean): number {
  const off = new Set(holidays);
  let total = 0;
  for (let t = toUtc(start).getTime(), last = toUtc(end).getTime(); t <= last; t += DAY) {
    const d = new Date(t);
    const dow = d.getUTCDay();
    const workday = countWeekends || (dow !== 0 && dow !== 6);
    if (workday && !off.has(d.toISOString().slice(0, 10))) total++;
  }
  return total;
}