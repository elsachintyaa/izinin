
"use client";

import { useState } from "react";
import {
  Mail, Ticket, Plus, Search, Copy, X,
  CalendarDays, Users, CheckCircle2, Clock,
  Ban, ChevronDown
} from "lucide-react";

type Invitation = {
  id: number;
  type: "Kode Perusahaan" | "Email";
  target: string;
  code: string;
  created: string;
  expires: string;
  maxUses: number;
  used: number;
  status: "Aktif" | "Kedaluwarsa" | "Nonaktif";
};

export default function UndanganPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([
    {
      id: 1,
      type: "Kode Perusahaan",
      target: "Semua karyawan",
      code: "IZN-AB12-CD34",
      created: "30 Nov 2026",
      expires: "30 Des 2026",
      maxUses: 20,
      used: 8,
      status: "Aktif",
    },
    {
      id: 2,
      type: "Email",
      target: "andi@email.com",
      code: "INV-EMAIL-001",
      created: "28 Nov 2026",
      expires: "05 Des 2026",
      maxUses: 1,
      used: 0,
      status: "Aktif",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<"company_code" | "email">("company_code");
  const [email, setEmail] = useState("");
  const [maxUses, setMaxUses] = useState("10");
  const [expires, setExpires] = useState("");
  const [generated, setGenerated] = useState("");

  const active = invitations.filter(i => i.status === "Aktif").length;
  const totalUsed = invitations.reduce((sum, i) => sum + i.used, 0);

  const filtered = invitations.filter(i => {
    const keyword = `${i.target} ${i.code}`.toLowerCase();
    return keyword.includes(search.toLowerCase()) &&
      (filter === "Semua" || i.status === filter);
  });

  function createInvitation() {
    if (!expires || (type === "email" && !email.trim())) {
      alert("Lengkapi email dan masa berlaku undangan.");
      return;
    }

    if (type === "email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Format email tidak valid.");
      return;
    }

    const code = type === "company_code"
      ? `IZN-${Math.random().toString(36).substring(2,6).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}`
      : `INV-${Math.random().toString(36).substring(2,10).toUpperCase()}`;

    const newInvitation: Invitation = {
      id: Date.now(),
      type: type === "company_code" ? "Kode Perusahaan" : "Email",
      target: type === "company_code" ? "Semua karyawan" : email,
      code,
      created: new Date().toLocaleDateString("id-ID", {
        day: "2-digit", month: "short", year: "numeric"
      }),
      expires: new Date(expires).toLocaleDateString("id-ID", {
        day: "2-digit", month: "short", year: "numeric"
      }),
      maxUses: type === "email" ? 1 : Number(maxUses),
      used: 0,
      status: "Aktif",
    };

    setInvitations(current => [newInvitation, ...current]);
    setGenerated(code);
    setShowForm(false);
    setEmail("");
    setExpires("");
    setMaxUses("10");
  }

  function toggleStatus(id: number) {
    setInvitations(current => current.map(item =>
      item.id === id
        ? {...item, status: item.status === "Aktif" ? "Nonaktif" : "Aktif"}
        : item
    ));
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC] p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-400">Manajemen</p>
            <h1 className="text-2xl font-bold text-gray-800">Undangan</h1>
            <p className="mt-1 text-sm text-gray-500">
              Kelola akses pendaftaran akun karyawan perusahaan.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#3979E8] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18}/> Buat Undangan
          </button>
        </div>

        {/* SUMMARY */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Summary
            icon={<Ticket size={21}/>}
            title="Total Undangan"
            value={invitations.length}
            color="blue"
          />
          <Summary
            icon={<CheckCircle2 size={21}/>}
            title="Undangan Aktif"
            value={active}
            color="green"
          />
          <Summary
            icon={<Users size={21}/>}
            title="Telah Digunakan"
            value={totalUsed}
            color="orange"
          />
        </div>

        {/* INFO */}
        <div className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <div className="rounded-xl bg-white p-2 text-blue-600">
            <Users size={20}/>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              Akses pendaftaran karyawan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Buat kode perusahaan untuk beberapa karyawan atau undangan
              email khusus untuk satu orang. Karyawan hanya dapat mendaftar
              menggunakan undangan yang valid.
            </p>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">Daftar Undangan</h2>
              <p className="mt-1 text-xs text-gray-400">
                Pantau kode dan tautan undangan perusahaan
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Cari undangan..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 sm:w-56"
                />
              </div>
              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
              >
                <option>Semua</option>
                <option>Aktif</option>
                <option>Nonaktif</option>
                <option>Kedaluwarsa</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Jenis Undangan</th>
                  <th className="px-5 py-4 font-medium">Kode / Email</th>
                  <th className="px-5 py-4 font-medium">Penggunaan</th>
                  <th className="px-5 py-4 font-medium">Masa Berlaku</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-center font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-blue-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                          {item.type === "Email" ? <Mail size={18}/> : <Ticket size={18}/>}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{item.type}</p>
                          <p className="text-xs text-gray-400">{item.target}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-700">{item.code}</p>
                      <button
                        onClick={() => navigator.clipboard.writeText(item.code)}
                        className="mt-1 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
                      >
                        <Copy size={12}/> Salin kode
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-700">
                        {item.used} / {item.maxUses}
                      </p>
                      <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{width:`${Math.min(100, item.used / item.maxUses * 100)}%`}}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-gray-400"/>
                        {item.expires}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.status === "Aktif"
                          ? "bg-green-50 text-green-600"
                          : item.status === "Nonaktif"
                          ? "bg-gray-100 text-gray-500"
                          : "bg-orange-50 text-orange-600"
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => toggleStatus(item.id)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                          item.status === "Aktif"
                            ? "border-red-100 text-red-500 hover:bg-red-50"
                            : "border-green-100 text-green-600 hover:bg-green-50"
                        }`}
                      >
                        {item.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      Belum ada undangan yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
            Menampilkan {filtered.length} undangan
          </div>
        </div>
      </div>

      {/* CREATE FORM */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-800">Buat Undangan Baru</h2>
                <p className="mt-1 text-xs text-gray-400">
                  Tentukan metode undangan karyawan.
                </p>
              </div>
              <button onClick={() => setShowForm(false)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
                <X size={19}/>
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-600">
                  Jenis Undangan
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setType("company_code")}
                    className={`rounded-xl border p-4 text-left ${
                      type === "company_code"
                        ? "border-blue-400 bg-blue-50"
                        : "border-gray-200"
                    }`}
                  >
                    <Ticket className="mb-2 text-blue-600"/>
                    <p className="text-sm font-semibold text-gray-800">Kode Perusahaan</p>
                    <p className="mt-1 text-xs text-gray-400">Untuk banyak karyawan</p>
                  </button>
                  <button
                    onClick={() => setType("email")}
                    className={`rounded-xl border p-4 text-left ${
                      type === "email"
                        ? "border-blue-400 bg-blue-50"
                        : "border-gray-200"
                    }`}
                  >
                    <Mail className="mb-2 text-blue-600"/>
                    <p className="text-sm font-semibold text-gray-800">Email</p>
                    <p className="mt-1 text-xs text-gray-400">Untuk satu karyawan</p>
                  </button>
                </div>
              </div>

              {type === "email" && (
                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-600">
                    Email Karyawan
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-400"
                  />
                </div>
              )}

              {type === "company_code" && (
                <div>
                  <label className="mb-2 block text-xs font-medium text-gray-600">
                    Maksimal Penggunaan
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maxUses}
                    onChange={e => setMaxUses(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-400"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-medium text-gray-600">
                  Tanggal Kedaluwarsa
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={expires}
                  onChange={e => setExpires(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-400"
                />
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
                {type === "company_code"
                  ? "Kode perusahaan dapat digunakan oleh beberapa karyawan sampai batas penggunaan tercapai."
                  : "Undangan email ditujukan khusus untuk satu alamat email dan hanya dapat digunakan satu kali."}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600"
                >
                  Batal
                </button>
                <button
                  onClick={createInvitation}
                  disabled={!expires || (type === "email" && !email.trim()) || (type === "company_code" && Number(maxUses) < 1)}
                  className="flex-1 rounded-xl bg-[#3979E8] py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Buat Undangan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GENERATED CODE */}
      {generated && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
              <CheckCircle2 size={28}/>
            </div>
            <h2 className="text-lg font-bold text-gray-800">
              Undangan Berhasil Dibuat!
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Berikut kode undangan yang dapat dibagikan.
            </p>
            <div className="my-5 rounded-xl border border-dashed border-blue-300 bg-blue-50 p-4">
              <p className="break-all text-lg font-bold tracking-wider text-blue-700">
                {generated}
              </p>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(generated)}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 py-3 text-sm font-semibold text-blue-600"
            >
              <Copy size={16}/> Salin Kode
            </button>
            <button
              onClick={() => setGenerated("")}
              className="w-full rounded-xl bg-[#3979E8] py-3 text-sm font-semibold text-white"
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Summary({icon,title,value,color}: {
  icon:React.ReactNode; title:string; value:number; color:string
}) {
  const styles:Record<string,string> = {
    blue:"bg-blue-50 text-blue-600",
    green:"bg-green-50 text-green-600",
    orange:"bg-orange-50 text-orange-500",
  };
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${styles[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400">{title}</p>
        <p className="mt-1 text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
