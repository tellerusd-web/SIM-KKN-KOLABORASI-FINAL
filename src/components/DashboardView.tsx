/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  FolderGit2, 
  MapPin, 
  CalendarCheck2, 
  FileCheck, 
  PlayCircle, 
  CheckCircle, 
  Image, 
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { Peserta, Presensi, ProgramKerja, LaporanHarian, Dokumentasi, UserSession } from '../types';
import { KELOMPOK_LIST } from '../data/initialData';

interface DashboardViewProps {
  pesertaList: Peserta[];
  presensiList: Presensi[];
  progjaList: ProgramKerja[];
  laporanList: LaporanHarian[];
  dokumentasiList: Dokumentasi[];
  session: UserSession;
  onNavigate: (view: string) => void;
  isProductionMode?: boolean;
}

export default function DashboardView({
  pesertaList,
  presensiList,
  progjaList,
  laporanList,
  dokumentasiList,
  session,
  onNavigate,
  isProductionMode = false
}: DashboardViewProps) {
  
  // Real-time calculations
  // If in demo mode (not production) and we have up to 10 participants, show 50 representing the 5 groups of 10 students.
  const totalMahasiswa = !isProductionMode && pesertaList.length <= 10 ? 50 : pesertaList.length;
  
  // Unique groups
  const totalKelompok = Array.from(new Set(pesertaList.map(p => p.kelompok))).filter(Boolean).length || 5;
  
  // Unique locations
  const totalLokasi = Array.from(new Set(pesertaList.map(p => p.lokasiKkn))).filter(Boolean).length || 5;
  
  // Attendance today (using current date YYYY-MM-DD or the static mock date 2026-07-14)
  const todayStr = '2026-07-14';
  const presensiHariIni = presensiList.filter(p => p.tanggal === todayStr).length;
  
  // Reports today
  const laporanHariIni = laporanList.filter(l => l.tanggal === todayStr).length;
  
  // Work program stats
  const progjaBerjalan = progjaList.filter(p => p.status === 'berjalan').length;
  const progjaSelesai = progjaList.filter(p => p.status === 'selesai').length;
  const totalProgja = progjaList.length;
  
  // Latest documentation
  const dokumentasiTerbaru = dokumentasiList.length;

  // Compute "Kelompok yang Perlu Perhatian"
  // Let's analyze groups: 'Kelompok 01', 'Kelompok 02', etc.
  const groupsWithAttention = React.useMemo(() => {
    const list = [
      { id: '1', nama: 'Kelompok 01', lokasi: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara', issues: [] as string[], type: 'warning' },
      { id: '2', nama: 'Kelompok 02', lokasi: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara', issues: [] as string[], type: 'warning' },
      { id: '3', nama: 'Kelompok 03', lokasi: 'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara', issues: [] as string[], type: 'warning' },
      { id: '4', nama: 'Kelompok 04', lokasi: 'Desa Labangka Barat, Kecamatan Babulu, Kabupaten Penajam Paser Utara', issues: [] as string[], type: 'warning' },
      { id: '5', nama: 'Kelompok 05', lokasi: 'Desa Labangka, Kecamatan Babulu, Kabupaten Penajam Paser Utara', issues: [] as string[], type: 'warning' },
    ];

    return list.map(g => {
      const issues = [];
      
      // 1. Check if any student in this group hasn't submitted attendance today (using todayStr)
      const groupStudents = pesertaList.filter(p => p.kelompok === g.nama);
      const groupPresensi = presensiList.filter(p => p.kelompok === g.nama && p.tanggal === todayStr);
      if (groupStudents.length > 0 && groupPresensi.length < groupStudents.length) {
        issues.push('Belum semua anggota mengisi presensi hari ini');
      }

      // 2. Check if no daily report submitted today
      const groupReportsToday = laporanList.filter(l => l.kelompok === g.nama && l.tanggal === todayStr);
      if (groupReportsToday.length === 0) {
        issues.push('Belum mengirim laporan harian hari ini');
      }

      // 3. Check reports with problems (kendala)
      const groupReportsWithKendala = laporanList.filter(l => l.kelompok === g.nama && l.kendala && l.kendala.trim().length > 0);
      if (groupReportsWithKendala.length > 0) {
        issues.push(`Ada ${groupReportsWithKendala.length} laporan dengan kendala lapangan`);
      }

      // 4. Check reports needing revision (perlu revisi)
      const groupReportsRevisi = laporanList.filter(l => l.kelompok === g.nama && l.statusValidasi === 'perlu direvisi');
      if (groupReportsRevisi.length > 0) {
        issues.push(`Ada ${groupReportsRevisi.length} laporan yang perlu direvisi`);
      }

      return {
        ...g,
        issues
      };
    }).filter(g => g.issues.length > 0);
  }, [pesertaList, presensiList, laporanList]);

  // Status badges
  const containerVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-amber-500 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10 pointer-events-none">
          <Activity size={320} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            Portal Kolaborasi KKN Kaltim
          </span>
          <h1 className="text-2xl md:text-3xl font-bold mt-2 tracking-tight">
            Selamat datang di SIM KKN Kolaborasi!
          </h1>
          <p className="text-white/90 mt-2 text-sm leading-relaxed">
            Sistem terpadu untuk menyinkronkan seluruh agenda, program kerja, presensi, dan pelaporan harian mahasiswa KKN Kolaborasi di Provinsi Kalimantan Timur. 
            Saat ini Anda masuk sebagai <strong className="text-white underline">{session.name}</strong> ({session.role.toUpperCase()}).
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Peserta */}
        <motion.div 
          variants={cardVariants}
          onClick={() => onNavigate('data')}
          className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 hover:border-emerald-500 cursor-pointer transition-all duration-200 group relative overflow-hidden"
          id="stat-mahasiswa"
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs md:text-sm font-medium">Total Mahasiswa</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-gradient-to-r group-hover:from-emerald-600 group-hover:to-amber-500 group-hover:text-white transition-colors">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-800">{totalMahasiswa}</span>
            <span className="text-xs text-emerald-600 font-medium">Orang</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 flex items-center">
            Lihat daftar peserta <ChevronRight size={12} className="ml-1" />
          </div>
        </motion.div>

        {/* Card 2: Kelompok */}
        <motion.div 
          variants={cardVariants}
          onClick={() => onNavigate('data')}
          className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 hover:border-emerald-500 cursor-pointer transition-all duration-200 group relative overflow-hidden"
          id="stat-kelompok"
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs md:text-sm font-medium">Total Kelompok</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-gradient-to-r group-hover:from-emerald-600 group-hover:to-amber-500 group-hover:text-white transition-colors">
              <FolderGit2 size={18} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-800">{totalKelompok}</span>
            <span className="text-xs text-emerald-600 font-medium">Kelompok</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 flex items-center">
            Penyebaran posko KKN <ChevronRight size={12} className="ml-1" />
          </div>
        </motion.div>

        {/* Card 3: Lokasi */}
        <motion.div 
          variants={cardVariants}
          onClick={() => onNavigate('data')}
          className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 hover:border-emerald-500 cursor-pointer transition-all duration-200 group relative overflow-hidden"
          id="stat-lokasi"
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs md:text-sm font-medium">Lokasi KKN</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-gradient-to-r group-hover:from-emerald-600 group-hover:to-amber-500 group-hover:text-white transition-colors">
              <MapPin size={18} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-800">{totalLokasi}</span>
            <span className="text-xs text-emerald-600 font-medium">Desa/Kel</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 flex items-center">
            Wilayah Kaltim <ChevronRight size={12} className="ml-1" />
          </div>
        </motion.div>

        {/* Card 4: Presensi Hari Ini */}
        <motion.div 
          variants={cardVariants}
          onClick={() => onNavigate('presensi')}
          className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 hover:border-emerald-500 cursor-pointer transition-all duration-200 group relative overflow-hidden"
          id="stat-presensi"
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-500 text-xs md:text-sm font-medium">Presensi Hari Ini</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-gradient-to-r group-hover:from-emerald-600 group-hover:to-amber-500 group-hover:text-white transition-colors">
              <CalendarCheck2 size={18} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-bold text-slate-800">{presensiHariIni}</span>
            <span className="text-xs text-emerald-600 font-medium">Terisi</span>
          </div>
          <div className="mt-2 text-xs text-slate-400 flex items-center">
            Status kehadiran harian <ChevronRight size={12} className="ml-1" />
          </div>
        </motion.div>
      </div>

      {/* Grid Row 2: Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 5: Laporan Masuk */}
        <div 
          onClick={() => onNavigate('laporan')}
          className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-100/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-100 text-violet-700 rounded-lg">
              <FileCheck size={18} />
            </div>
            <div>
              <p className="text-slate-500 text-xs font-medium">Laporan Masuk Hari Ini</p>
              <p className="text-lg font-bold text-slate-800">{laporanHariIni} Laporan</p>
            </div>
          </div>
        </div>

        {/* Card 6: Program Kerja Berjalan */}
        <div 
          onClick={() => onNavigate('progja')}
          className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-100/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <PlayCircle size={18} />
            </div>
            <div>
              <p className="text-slate-500 text-xs font-medium">Progja Sedang Berjalan</p>
              <p className="text-lg font-bold text-slate-800">{progjaBerjalan} / {totalProgja} Progja</p>
            </div>
          </div>
        </div>

        {/* Card 7: Program Kerja Selesai & Dokumentasi */}
        <div 
          onClick={() => onNavigate('dokumentasi')}
          className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-100/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-pink-100 text-pink-700 rounded-lg">
              <Image size={18} />
            </div>
            <div>
              <p className="text-slate-500 text-xs font-medium">Galeri Dokumentasi</p>
              <p className="text-lg font-bold text-slate-800">{dokumentasiTerbaru} File Terunggah</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progja Progress Dashboard Section (Real-Time Tracker) */}
      <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-600" />
              Progress Real-Time Program Kerja Kelompok KKN
            </h2>
            <p className="text-slate-500 text-xs">Peta capaian implementasi program kerja unggulan di setiap wilayah desa bimbingan.</p>
          </div>
          <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md font-medium border border-emerald-100 self-start sm:self-auto">
            Metode: Akumulatif
          </span>
        </div>

        <div className="space-y-4">
          {KELOMPOK_LIST.map((kelName, idx) => {
            const listKel = progjaList.filter(p => p.kelompok === kelName);
            const total = listKel.length;
            const selesai = listKel.filter(p => p.status === 'selesai').length;
            const berjalan = listKel.filter(p => p.status === 'berjalan').length;
            const percent = total > 0 ? Math.round(((selesai + berjalan * 0.5) / total) * 100) : 20 + idx * 15;
            
            // Get location name for this group
            const student = pesertaList.find(p => p.kelompok === kelName);
            const lokasiShort = student ? student.lokasiKkn.split(',')[0] : `Lokasi Binaan ${kelName}`;

            return (
              <div key={kelName} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700">{kelName} <span className="text-slate-400 font-normal">({lokasiShort})</span></span>
                  <span className="text-emerald-600 font-semibold">{percent}% Progres</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                  <div 
                    style={{ width: `${total > 0 ? (selesai / total) * 100 : 30 + idx * 10}%` }} 
                    className="bg-emerald-600 h-full transition-all duration-500"
                    title="Selesai"
                  />
                  <div 
                    style={{ width: `${total > 0 ? (berjalan / total) * 100 : 20 + idx * 5}%` }} 
                    className="bg-amber-400 h-full transition-all duration-500"
                    title="Berjalan"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>{total > 0 ? `${selesai} Selesai, ${berjalan} Berjalan` : '1 Selesai, 1 Berencana'}</span>
                  <span>Target: {total > 0 ? total : 2} Program</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kelompok Yang Perlu Perhatian */}
      <div className="bg-white p-5 rounded-xl border border-red-100 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 bg-red-50 text-red-600 rounded-lg">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Kelompok yang Perlu Perhatian
            </h2>
            <p className="text-slate-500 text-xs">
              Deteksi otomatis kendala administratif, ketidakhadiran, atau keterlambatan laporan berdasarkan data harian.
            </p>
          </div>
        </div>

        {groupsWithAttention.length === 0 ? (
          <div className="text-center py-6 bg-slate-50 rounded-xl border border-slate-100">
            <CheckCircle className="mx-auto text-emerald-500 mb-2" size={32} />
            <p className="text-slate-700 font-medium text-sm">Semua Kelompok Aman</p>
            <p className="text-slate-400 text-xs">Tidak ada isu, kendala harian, atau tenggat waktu yang terlanggar hari ini.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100 text-xs">
                  <th className="p-3">Nama Kelompok</th>
                  <th className="p-3">Lokasi Posko</th>
                  <th className="p-3">Indikator Masalah / Kebutuhan Tindakan</th>
                  <th className="p-3 text-right">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupsWithAttention.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-3 font-semibold text-slate-800">{g.nama}</td>
                    <td className="p-3 text-slate-500 text-xs max-w-xs truncate">{g.lokasi}</td>
                    <td className="p-3 space-y-1.5">
                      {g.issues.map((issue, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-amber-700 font-medium bg-amber-50 px-2 py-1 rounded-md border border-amber-100/60 w-fit">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                          {issue}
                        </div>
                      ))}
                    </td>
                    <td className="p-3 text-right">
                      <button 
                        onClick={() => {
                          if (g.issues.some(i => i.includes('presensi'))) {
                            onNavigate('presensi');
                          } else if (g.issues.some(i => i.includes('laporan') || i.includes('revisi') || i.includes('kendala'))) {
                            onNavigate('laporan');
                          } else {
                            onNavigate('laporan');
                          }
                        }}
                        className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white font-medium px-3 py-1.5 rounded-lg shadow-sm transition-colors cursor-pointer"
                      >
                        Periksa Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Guide for Role testing */}
      <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-100 text-slate-700 text-xs space-y-1">
        <h3 className="font-semibold text-blue-800">Petunjuk Prototipe KKN:</h3>
        <p>Aplikasi ini mengaktifkan batasan hak akses sesuai dengan peran yang aktif.</p>
        <p>Gunakan menu <strong>Pengaturan Akun</strong> di sidebar atau klik profil di pojok kanan atas untuk berpindah peran secara instan (Admin, DPL, Ketua, atau Mahasiswa) guna meninjau skenario masing-masing.</p>
      </div>
    </motion.div>
  );
}
