// Data sementara untuk tahap UI. Diganti query Supabase di tahap berikutnya.
export type LeaveKind = "cuti" | "sakit" | "lainnya";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export const KIND_LABEL: Record<LeaveKind, string> = { cuti: "Izin Cuti", sakit: "Izin Sakit", lainnya: "Izin Keperluan Lainnya" };
export const STATUS_LABEL: Record<LeaveStatus, string> = { pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak", cancelled: "Dibatalkan" };

export interface LeaveItem {
  id: string; kind: LeaveKind; status: LeaveStatus; range: string; days: number;
  reason: string; document?: { name: string; size: string }; employee?: string; employeeNumber?: string; department?: string;
}

export const profile = {
  fullName: "Elsa Chintya A.", email: "elsachintyaa@gmail.com", phone: "+62 812 3456 7890",
  jobTitle: "Intern", department: "Sistem Digital", hireDate: "1 Feb 2025", employeeNumber: "EMP-0001",
};

export const leaves: LeaveItem[] = [
  { id: "1", kind: "sakit", status: "approved", range: "22 Apr 2025 – 23 Apr 2025", days: 1, reason: "Demam dan flu, tidak bisa masuk kerja/magang, untuk sementara waktu. Mohon izin.", document: { name: "Surat Keterangan Dokter.pdf", size: "1,2 MB" }, employee: "Elsa Chintya A.", employeeNumber: "EMP-0001", department: "Sistem Digital" },
  { id: "2", kind: "cuti", status: "pending", range: "10 Apr 2025 – 11 Apr 2025", days: 2, reason: "Urusan keluarga.", employee: "Dimas Pratama", employeeNumber: "EMP-0002", department: "Desain" },
  { id: "3", kind: "lainnya", status: "rejected", range: "5 Apr 2025", days: 1, reason: "Keperluan pribadi.", employee: "Rani Wulandari", employeeNumber: "EMP-0003", department: "Sistem Digital" },
  { id: "4", kind: "sakit", status: "approved", range: "15 Mar 2025 – 16 Mar 2025", days: 2, reason: "Sakit perut.", employee: "Bagas Saputra", employeeNumber: "EMP-0004", department: "Operasional" },
  { id: "5", kind: "cuti", status: "approved", range: "3 Mar 2025", days: 1, reason: "Acara keluarga.", employee: "Elsa Chintya A.", employeeNumber: "EMP-0001", department: "Sistem Digital" },
];

export interface NotifItem { id: string; group: "izin" | "sistem"; tone: "blue" | "pink" | "warn"; title: string; text: string; ago: string }
export const notifications: NotifItem[] = [
  { id: "n1", group: "izin", tone: "blue", title: "Izin Anda telah disetujui", text: "Izin sakit (22 Apr 2025 – 23 Apr 2025)", ago: "2 jam yang lalu" },
  { id: "n2", group: "izin", tone: "pink", title: "Pengajuan izin diproses", text: "Izin cuti (10 Apr 2025 – 11 Apr 2025)", ago: "5 jam yang lalu" },
  { id: "n3", group: "izin", tone: "pink", title: "Izin Anda ditolak", text: "Izin keperluan lainnya (5 Apr 2025)", ago: "1 hari yang lalu" },
  { id: "n4", group: "sistem", tone: "warn", title: "Pengingat", text: "Jangan lupa mengisi logbook magang mingguan.", ago: "2 hari yang lalu" },
  { id: "n5", group: "sistem", tone: "blue", title: "Selamat datang di IZININ", text: "Terima kasih sudah bergabung!", ago: "3 hari yang lalu" },
];
