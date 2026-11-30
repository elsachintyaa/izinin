import { Camera } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { profile } from "@/lib/mock-data";

// Departemen & jabatan hanya bisa diubah HR (sesuai aturan otorisasi), jadi ditampilkan read-only.
export default function EditProfil() {
  return (
    <div>
      <PageHeader title="Edit Profil" back="/profil" />
      <form className="space-y-4 px-5">
        <div className="relative mx-auto h-24 w-24"><Avatar name={profile.fullName} size={96} /><span className="clay-tile tile-blue absolute bottom-0 right-0 h-8 w-8 rounded-full"><Camera size={14} /></span></div>
        <div><label className="label">Nama Lengkap</label><input className="field" defaultValue={profile.fullName} /></div>
        <div><label className="label">Email</label><input className="field opacity-70" defaultValue={profile.email} readOnly /></div>
        <div><label className="label">No. Telepon</label><input className="field" defaultValue={profile.phone} /></div>
        <div><label className="label">Departemen</label><input className="field opacity-70" defaultValue={profile.department} readOnly /></div>
        <div><label className="label">Jabatan</label><input className="field opacity-70" defaultValue={profile.jobTitle} readOnly /></div>
        <button type="button" className="clay-btn clay-btn-blue min-h-[52px] w-full text-[14px]">Simpan Perubahan</button>
      </form>
    </div>
  );
}
