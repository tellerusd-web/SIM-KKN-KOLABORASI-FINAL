/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Mail, 
  UserCheck, 
  Hash, 
  Layers, 
  Trash2, 
  RefreshCw, 
  ShieldCheck,
  CheckCircle,
  Users2
} from 'lucide-react';
import { UserSession, UserRole, Peserta } from '../types';
import { KELOMPOK_LIST, DPL_LIST } from '../data/initialData';

// Map each of the 5 groups (in Babulu subdistrict) with their Ketua and Anggota
export const MAPPING_DEMO_KKS = {
  ketua: {
    'Kelompok 01': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Babulu Laut',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 02': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Babulu Darat',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 03': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Rintik',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 04': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Labangka Barat',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 05': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Labangka',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    }
  },
  mahasiswa: {
    'Kelompok 01': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Babulu Laut',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 02': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Babulu Darat',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 03': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Rintik',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 04': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Labangka Barat',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    },
    'Kelompok 05': {
      name: '',
      email: '',
      nim: '',
      desa: 'Desa Labangka',
      dpl: 'Dr. H. Rais Abdullah, MA., Ph.D'
    }
  }
} as const;

interface PengaturanViewProps {
  session: UserSession;
  onChangeSession: (session: UserSession) => void;
  onResetDatabase: () => void;
  isProductionMode: boolean;
  onToggleProductionMode: (enabled: boolean) => void;
  pesertaList?: Peserta[];
  onEditPeserta?: (id: string, peserta: Partial<Peserta>) => Promise<void>;
}

export default function PengaturanView({
  session,
  onChangeSession,
  onResetDatabase,
  isProductionMode,
  onToggleProductionMode,
  pesertaList = [],
  onEditPeserta
}: PengaturanViewProps) {
  
  // Local state for form
  const [role, setRole] = useState<UserRole>(session.role);
  const [name, setName] = useState(session.name);
  const [email, setEmail] = useState(session.email);
  const [nim, setNim] = useState(session.nim || '');
  const [kelompok, setKelompok] = useState(session.kelompok || KELOMPOK_LIST[0]);
  const [dplName, setDplName] = useState(session.dplName || DPL_LIST[0]);
  const [isSaved, setIsSaved] = useState(false);

  // Sync with session prop updates
  useEffect(() => {
    setRole(session.role);
    setName(session.name);
    setEmail(session.email);
    setNim(session.nim || '');
    setKelompok(session.kelompok || KELOMPOK_LIST[0]);
    setDplName(session.dplName || DPL_LIST[0]);
  }, [session]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      alert('Nama dan Email wajib diisi!');
      return;
    }

    onChangeSession({
      role,
      name,
      email,
      nim: (role === 'mahasiswa' || role === 'ketua') ? nim : undefined,
      kelompok: (role === 'mahasiswa' || role === 'ketua') ? kelompok : undefined,
      dplName: (role === 'dpl') ? dplName : undefined
    });

    // Also update matching student in Firestore (pesertaList) so it is persistent!
    if ((role === 'mahasiswa' || role === 'ketua') && session.nim && onEditPeserta) {
      const matchedPeserta = pesertaList.find(p => p.nim === session.nim);
      if (matchedPeserta) {
        try {
          await onEditPeserta(matchedPeserta.id, {
            nama: name,
            email: email,
            nim: nim,
            kelompok: kelompok
          });
        } catch (err) {
          console.error('Gagal menyimpan ke Firebase:', err);
        }
      }
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Pre-fill templates based on role choice and instant switch
  const handleRolePreset = (selectedRole: UserRole, targetKelompok?: string) => {
    setRole(selectedRole);
    let nextName = '';
    let nextEmail = '';
    let nextNim = '';
    let nextKel = targetKelompok || kelompok;
    let nextDpl = dplName;

    if (selectedRole === 'admin') {
      nextName = 'Kiswanto, S.Hut., MP., Ph.D.';
      nextEmail = 'lp2m.admin@unmul.ac.id';
    } else if (selectedRole === 'dpl') {
      nextName = 'Dr. H. Rais Abdullah, MA., Ph.D';
      nextEmail = 'rais.abdullah@unmul.ac.id';
      nextDpl = 'Dr. H. Rais Abdullah, MA., Ph.D';
    } else if (selectedRole === 'ketua') {
      const activeKel = nextKel || 'Kelompok 01';
      const matched = pesertaList.find(p => p.kelompok === activeKel && p.jabatan === 'Ketua Kelompok');
      if (matched) {
        nextName = matched.nama;
        nextEmail = matched.email;
        nextNim = matched.nim;
      } else {
        const activeKelMapping = (activeKel in MAPPING_DEMO_KKS.ketua) ? activeKel as keyof typeof MAPPING_DEMO_KKS.ketua : 'Kelompok 01';
        const data = MAPPING_DEMO_KKS.ketua[activeKelMapping];
        nextName = data.name || `Ketua ${activeKel}`;
        nextEmail = data.email || `ketua.${activeKel.toLowerCase().replace(' ', '')}@unmul.ac.id`;
        nextNim = data.nim || 'Belum diatur';
      }
      nextKel = activeKel;
    } else {
      const activeKel = nextKel || 'Kelompok 01';
      const matched = pesertaList.find(p => p.kelompok === activeKel && p.jabatan === 'Anggota Mahasiswa');
      if (matched) {
        nextName = matched.nama;
        nextEmail = matched.email;
        nextNim = matched.nim;
      } else {
        const activeKelMapping = (activeKel in MAPPING_DEMO_KKS.mahasiswa) ? activeKel as keyof typeof MAPPING_DEMO_KKS.mahasiswa : 'Kelompok 01';
        const data = MAPPING_DEMO_KKS.mahasiswa[activeKelMapping];
        nextName = data.name || `Anggota ${activeKel}`;
        nextEmail = data.email || `anggota.${activeKel.toLowerCase().replace(' ', '')}@unmul.ac.id`;
        nextNim = data.nim || 'Belum diatur';
      }
      nextKel = activeKel;
    }

    setName(nextName);
    setEmail(nextEmail);
    setNim(nextNim);
    setKelompok(nextKel);
    setDplName(nextDpl);

    // Automatically trigger instant update so user doesn't have to submit manually
    onChangeSession({
      role: selectedRole,
      name: nextName,
      email: nextEmail,
      nim: (selectedRole === 'mahasiswa' || selectedRole === 'ketua') ? nextNim : undefined,
      kelompok: (selectedRole === 'mahasiswa' || selectedRole === 'ketua') ? nextKel : undefined,
      dplName: (selectedRole === 'dpl') ? nextDpl : undefined
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Simulasi Akun & Login</h1>
        <p className="text-slate-500 text-sm">
          Pilih profil pengguna untuk meninjau pembatasan hak akses, penginputan, serta navigasi menu harian.
        </p>
      </div>

      {/* Role Selection Quick Preset Panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Skenario Demo Cepat (Klik untuk Ubah Akun Instan)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Admin */}
          <button
            type="button"
            onClick={() => handleRolePreset('admin')}
            className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
              role === 'admin' 
                ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500' 
                : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <ShieldCheck className="text-emerald-600 mb-1" size={18} />
            <p className="font-bold text-xs text-slate-800">Admin LP2M</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Skenario Super Admin</p>
          </button>

          {/* DPL */}
          <button
            type="button"
            onClick={() => handleRolePreset('dpl')}
            className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
              role === 'dpl' 
                ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500' 
                : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <Users2 className="text-emerald-600 mb-1" size={18} />
            <p className="font-bold text-xs text-slate-800">Dosen (DPL)</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Bimbingan Kelompok</p>
          </button>

          {/* Ketua */}
          <button
            type="button"
            onClick={() => handleRolePreset('ketua')}
            className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
              role === 'ketua' 
                ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500' 
                : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <UserCheck className="text-emerald-600 mb-1" size={18} />
            <p className="font-bold text-xs text-slate-800">Ketua Kelompok</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Isi Laporan & Progja</p>
          </button>

          {/* Mahasiswa */}
          <button
            type="button"
            onClick={() => handleRolePreset('mahasiswa')}
            className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
              role === 'mahasiswa' 
                ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500' 
                : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
            }`}
          >
            <User className="text-emerald-600 mb-1" size={18} />
            <p className="font-bold text-xs text-slate-800">Anggota Mhs</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Isi Presensi Harian</p>
          </button>
        </div>

        {/* Sub-selector for Ketua / Anggota */}
        {(role === 'ketua' || role === 'mahasiswa') && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Pilih Kelompok / Desa Binaan ({role === 'ketua' ? 'Ketua Kelompok' : 'Anggota Mahasiswa'}):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {Object.entries(MAPPING_DEMO_KKS[role === 'ketua' ? 'ketua' : 'mahasiswa']).map(([key, data]) => {
                const isActive = kelompok === key;
                const currentJabatan = role === 'ketua' ? 'Ketua Kelompok' : 'Anggota Mahasiswa';
                const matchedStudent = pesertaList.find(p => p.kelompok === key && p.jabatan === currentJabatan);
                const displayName = matchedStudent ? matchedStudent.nama : (role === 'ketua' ? `Ketua ${key}` : `Anggota ${key}`);
                const displayNim = matchedStudent ? matchedStudent.nim : 'Belum diatur';
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleRolePreset(role, key)}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all flex flex-col justify-between ${
                      isActive 
                        ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500 shadow-2xs' 
                        : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div>
                      <p className="font-extrabold text-[11px] text-slate-800">{key}</p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{data.desa}</p>
                    </div>
                    <div className="mt-2 pt-1.5 border-t border-slate-100 w-full">
                      <p className="text-[10px] text-emerald-600 font-bold truncate" title={displayName}>
                        {displayName}
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5 font-mono truncate">{displayNim}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Profile Form */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-700">Form Detail Informasi Akun</h2>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama Lengkap *</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 text-slate-400" size={14} />
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Pengguna"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Alamat Email *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-slate-400" size={14} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@unmul.ac.id"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Peran Sistem (Role) *</label>
              <select 
                value={role}
                onChange={(e) => handleRolePreset(e.target.value as UserRole)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none text-slate-700 font-medium"
              >
                <option value="admin">Admin / LP2M</option>
                <option value="dpl">DPL (Dosen Pendamping Lapangan)</option>
                <option value="ketua">Ketua Kelompok</option>
                <option value="mahasiswa">Mahasiswa Anggota</option>
              </select>
            </div>

            {/* Render dynamically if student/leader */}
            {(role === 'mahasiswa' || role === 'ketua') && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nomor Induk Mahasiswa (NIM) *</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-2.5 text-slate-400" size={14} />
                  <input 
                    type="text" 
                    required
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    placeholder="2109106001"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none font-mono"
                  />
                </div>
              </div>
            )}

            {/* Render dynamically if DPL */}
            {role === 'dpl' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama DPL Pendamping *</label>
                <select 
                  value={dplName}
                  onChange={(e) => setDplName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none text-slate-700 font-medium"
                >
                  {DPL_LIST.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            )}
          </div>

          {/* Group assignment selection for student or leader */}
          {(role === 'mahasiswa' || role === 'ketua') && (
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Penugasan Kelompok KKN *</label>
              <div className="relative">
                <Layers className="absolute left-3 top-2.5 text-slate-400" size={14} />
                <select 
                  value={kelompok}
                  onChange={(e) => setKelompok(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-teal-500 outline-none text-slate-700 font-medium"
                >
                  {KELOMPOK_LIST.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* Submit button with animations and alerts */}
          <div className="pt-4 border-t flex items-center justify-between">
            <p className="text-[10px] text-slate-400 italic">
              * Perubahan akan langsung disinkronkan ke cookie sesi local browser Anda.
            </p>
            
            <div className="flex items-center gap-2">
              {isSaved && (
                <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                  <CheckCircle size={14} /> Tersimpan!
                </span>
              )}
              <button 
                type="submit"
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-5 py-2 rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Mode Produksi & Demo Switcher */}
      <div className={`p-5 rounded-xl border transition-all ${
        isProductionMode 
          ? 'bg-emerald-50/70 border-emerald-200' 
          : 'bg-indigo-50/60 border-indigo-100'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className={`text-sm font-bold flex items-center gap-1.5 ${
              isProductionMode ? 'text-emerald-900' : 'text-indigo-900'
            }`}>
              <ShieldCheck size={18} />
              Status Mode Aplikasi: {isProductionMode ? 'Mode Produksi Resmi' : 'Mode Demo / Sandbox'}
            </h3>
            <div className="text-slate-600 text-xs leading-relaxed max-w-lg">
              {isProductionMode ? (
                <p>
                  <strong>Aktif: Database Bersih.</strong> Aplikasi saat ini berjalan dalam mode resmi. Seluruh data dummy bawaan telah dihapus dari Firebase, memberikan ruang bersih untuk peserta KKN dan DPL asli menginput data riil.
                </p>
              ) : (
                <p>
                  <strong>Aktif: Mode Demo.</strong> Sangat cocok untuk simulasi, presentasi, atau uji coba. Firebase diisi dengan beberapa data dummy (mahasiswa, presensi, progja, dll.) agar Anda dapat langsung mendemonstrasikan fitur tanpa input manual.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const msg = isProductionMode 
                ? 'Apakah Anda ingin menonaktifkan Mode Produksi dan kembali ke Mode Demo? Ini akan memulihkan data dummy bawaan ke Firebase.'
                : 'PENTING: Apakah Anda ingin mengaktifkan MODE PRODUKSI RESMI? Seluruh data dummy bawaan di Firebase akan DIHAPUS BERSIH untuk mempersiapkan sistem digunakan secara resmi oleh peserta KKN nyata.';
              if (confirm(msg)) {
                onToggleProductionMode(!isProductionMode);
                alert(`Berhasil beralih ke ${!isProductionMode ? 'Mode Produksi Resmi (Database Bersih)' : 'Mode Demo / Sandbox'}!`);
              }
            }}
            className={`px-4 py-2 text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors shrink-0 text-center ${
              isProductionMode 
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isProductionMode ? 'Switch ke Mode Demo' : 'Aktifkan Mode Produksi'}
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50/60 rounded-xl border border-red-100 p-5 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-red-900 flex items-center gap-1.5">
            <Trash2 size={16} /> Zona Reset (Developer/LP2M)
          </h3>
          <p className="text-slate-600 text-xs mt-1 leading-relaxed">
            Jika data simulasi Anda dirasa terlalu penuh atau Anda ingin mengembalikan daftar peserta, program kerja, presensi harian, dan dokumentasi kembali ke setelan pabrik (default dummy), gunakan opsi di bawah ini.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm('Apakah Anda yakin ingin mengatur ulang data aplikasi KKN kembali ke kondisi awal? Seluruh program kerja dan presensi baru akan terhapus.')) {
              onResetDatabase();
              alert('Database dummy KKN berhasil diatur ulang ke kondisi default!');
            }
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          <RefreshCw size={14} />
          Atur Ulang Seluruh Data Dummy
        </button>
      </div>
    </div>
  );
}
