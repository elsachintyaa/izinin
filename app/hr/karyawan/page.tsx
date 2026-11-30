
"use client";

import { useMemo, useState } from "react";
import {
  Search, Users, UserCheck, UserX, BriefcaseBusiness,
  Eye, Pencil, X, Building2, CalendarDays, Mail,
  Phone, ChevronDown, Filter, Plus
} from "lucide-react";

type Employee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  joined: string;
  status: "Aktif" | "Nonaktif";
};

const initialEmployees: Employee[] = [
  {
    id: "EMP-0001",
    name: "Anisa Aprilia",
    email: "anisa@perusahaan.com",
    phone: "081234567890",
    department: "Human Resources",
    position: "Staff HR",
    joined: "2025-01-10",
    status: "Aktif",
  },
  {
    id: "EMP-0002",
    name: "Dimas Pratama",
    email: "dimas@perusahaan.com",
    phone: "081234567891",
    department: "IT",
    position: "IT Support",
    joined: "2025-02-15",
    status: "Aktif",
  },
  {
    id: "EMP-0003",
    name: "Nadia Putri",
    email: "nadia@perusahaan.com",
    phone: "081234567892",
    department: "Finance",
    position: "Finance Staff",
    joined: "2025-03-01",
    status: "Nonaktif",
  },
];

const inputStyle =
  "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

export default function KaryawanPage() {
  const [employees, setEmployees] = useState(initialEmployees);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [selected, setSelected] = useState<Employee | null>(null);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const keyword =
        `${employee.name} ${employee.id} ${employee.email}`.toLowerCase();

      const matchSearch = keyword.includes(search.toLowerCase());
      const matchFilter =
        filter === "Semua" || employee.status === filter;

      return matchSearch && matchFilter;
    });
  }, [employees, search, filter]);

  const activeCount = employees.filter(
    (e) => e.status === "Aktif"
  ).length;

  const saveEmployee = () => {
    if (!editing) return;

    setEmployees((current) =>
      current.map((employee) =>
        employee.id === editing.id ? editing : employee
      )
    );

    setEditing(null);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] p-4 md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-400">Manajemen</p>
            <h1 className="text-2xl font-bold text-gray-800">
              Data Karyawan
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Kelola informasi dan data seluruh karyawan perusahaan.
            </p>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Summary
            icon={<Users size={21} />}
            title="Total Karyawan"
            value={employees.length}
            color="blue"
          />
          <Summary
            icon={<UserCheck size={21} />}
            title="Karyawan Aktif"
            value={activeCount}
            color="green"
          />
          <Summary
            icon={<UserX size={21} />}
            title="Karyawan Nonaktif"
            value={employees.length - activeCount}
            color="orange"
          />
        </div>

        {/* TABLE */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">
                Daftar Karyawan
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Informasi seluruh anggota perusahaan
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau ID..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 sm:w-64"
                />
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none sm:w-40"
                >
                  <option>Semua</option>
                  <option>Aktif</option>
                  <option>Nonaktif</option>
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Karyawan</th>
                  <th className="px-5 py-4 font-medium">ID Karyawan</th>
                  <th className="px-5 py-4 font-medium">Departemen</th>
                  <th className="px-5 py-4 font-medium">Jabatan</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-center font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="transition hover:bg-blue-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-600">
                          {employee.name.slice(0, 1)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">
                            {employee.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-medium text-gray-600">
                      {employee.id}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {employee.department}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {employee.position}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        employee.status === "Aktif"
                          ? "bg-green-50 text-green-600"
                          : "bg-gray-100 text-gray-500"
                      }`}>
                        {employee.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelected(employee);
                            setShowDetail(true);
                          }}
                          className="flex items-center gap-1.5 rounded-lg border border-blue-100 px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={14} /> Detail
                        </button>
                        <button
                          onClick={() => setEditing({ ...employee })}
                          className="flex items-center gap-1.5 rounded-lg bg-[#3979E8] px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      Karyawan tidak ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
            Menampilkan {filteredEmployees.length} dari {employees.length} karyawan
          </div>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {showDetail && selected && (
        <Modal title="Detail Karyawan" close={() => setShowDetail(false)}>
          <div className="mb-5 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-blue-600">
              {selected.name.slice(0, 1)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">{selected.name}</h3>
              <p className="text-sm text-gray-400">{selected.id}</p>
              <span className="mt-1 inline-block rounded-full bg-green-50 px-3 py-1 text-xs text-green-600">
                {selected.status}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Info icon={<Mail size={16}/>} label="Email" value={selected.email}/>
            <Info icon={<Phone size={16}/>} label="Nomor Telepon" value={selected.phone}/>
            <Info icon={<Building2 size={16}/>} label="Departemen" value={selected.department}/>
            <Info icon={<BriefcaseBusiness size={16}/>} label="Jabatan" value={selected.position}/>
            <Info icon={<CalendarDays size={16}/>} label="Tanggal Bergabung" value={selected.joined}/>
          </div>
          <button
            onClick={() => {
              setShowDetail(false);
              setEditing({ ...selected });
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3979E8] py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Pencil size={16}/> Edit Data Karyawan
          </button>
        </Modal>
      )}

      {/* EDIT MODAL */}
      {editing && (
        <Modal title="Edit Data Karyawan" close={() => setEditing(null)}>
          <div className="space-y-4">
            <Field label="Nama Lengkap">
              <input className={inputStyle} value={editing.name}
                onChange={(e) => setEditing({...editing, name:e.target.value})}/>
            </Field>
            <Field label="Email">
              <input className={inputStyle} type="email" value={editing.email}
                onChange={(e) => setEditing({...editing, email:e.target.value})}/>
            </Field>
            <Field label="Nomor Telepon">
              <input className={inputStyle} value={editing.phone}
                onChange={(e) => setEditing({...editing, phone:e.target.value})}/>
            </Field>
            <Field label="Departemen">
              <input className={inputStyle} value={editing.department}
                onChange={(e) => setEditing({...editing, department:e.target.value})}/>
            </Field>
            <Field label="Jabatan">
              <input className={inputStyle} value={editing.position}
                onChange={(e) => setEditing({...editing, position:e.target.value})}/>
            </Field>
            <Field label="Tanggal Bergabung">
              <input type="date" className={inputStyle} value={editing.joined}
                onChange={(e) => setEditing({...editing, joined:e.target.value})}/>
            </Field>
            <Field label="Status Karyawan">
              <select className={inputStyle} value={editing.status}
                onChange={(e) => setEditing({...editing, status:e.target.value as Employee["status"]})}>
                <option>Aktif</option>
                <option>Nonaktif</option>
              </select>
            </Field>
            <div className="flex gap-3 pt-3">
              <button onClick={() => setEditing(null)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600">
                Batal
              </button>
              <button onClick={saveEmployee}
                className="flex-1 rounded-xl bg-[#3979E8] py-3 text-sm font-semibold text-white hover:bg-blue-700">
                Simpan Perubahan
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Summary({icon,title,value,color}: {
  icon: React.ReactNode; title:string; value:number; color:string
}) {
  const styles: Record<string,string> = {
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

function Modal({title,children,close}: {
  title:string; children:React.ReactNode; close:()=>void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/40 p-4">
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-bold text-gray-800">{title}</h2>
          <button onClick={close} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
            <X size={19}/>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({label,children}: {
  label:string; children:React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      {children}
    </div>
  );
}

function Info({icon,label,value}: {
  icon:React.ReactNode; label:string; value:string
}) {
  return (
    <div className="rounded-xl bg-gray-50 p-3">
      <div className="mb-2 flex items-center gap-2 text-blue-500">
        {icon}<span className="text-xs text-gray-400">{label}</span>
      </div>
      <p className="break-words text-sm font-medium text-gray-700">{value || "-"}</p>
    </div>
  );
}
