/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardCheck, 
  Plus, 
  FileCheck, 
  FileText, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  HelpCircle,
  X,
  Calendar,
  Clock,
  Users,
  Paperclip,
  TrendingUp,
  Search,
  Filter,
  ArrowRight
} from 'lucide-react';
import { LaporanHarian, ValidasiStatus, UserSession } from '../types';
import { KELOMPOK_LIST } from '../data/initialData';

interface LaporanViewProps {
  laporanList: LaporanHarian[];
  session: UserSession;
  onAddLaporan: (laporan: Omit<LaporanHarian, 'id' | 'statusValidasi' | 'catatanDpl'>) => void;
  onValidateLaporan: (id: string, status: ValidasiStatus, catatan: string) => void;
}

export default function LaporanView({
  laporanList,
  session,
  onAddLaporan,
  onValidateLaporan
}: LaporanViewProps) {
  
  // Filtering states
  const [filterDate, setFilterDate] = useState('');
  const [filterKelompok, setFilterKelompok] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isValidateOpen, setIsValidateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedLaporan, setSelectedLaporan] = useState<LaporanHarian | null>(null);

  // Form states
  const staticToday = '2026-07-14';
  const [formData, setFormData] = useState({
    tanggal: staticToday,
    namaKegiatan: '',
    lokasiKegiatan: '',
    waktuKegiatan: '08:00 - 12:00',
    sasaranKegiatan: '',
    jumlahPeserta: 10,
    hasilKegiatan: '',
    kendala: '',
    solusi: '',
    dokumenPendukung: '',
    kelompok: session.kelompok || KELOMPOK_LIST[0]
  });

  // Validation Form states
  const [validStatus, setValidStatus] = useState<ValidasiStatus>('belum ditinjau');
  const [catatanDpl, setCatatanDpl] = useState('');

  // Simulated file upload name helper
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Role Permissions
  const canSubmit = session.role === 'admin' || session.role === 'ketua';
  const canValidate = session.role === 'admin' || session.role === 'dpl';

  // Handle simulated upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        setUploadedFileName(file.name);
        setFormData(prev => ({ ...prev, dokumenPendukung: file.name }));
        setIsUploading(false);
      }, 1000);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaKegiatan || !formData.lokasiKegiatan || !formData.hasilKegiatan) {
      alert('Harap isi field wajib: Nama Kegiatan, Lokasi, dan Hasil Kegiatan!');
      return;
    }

    onAddLaporan({
      ...formData,
      jumlahPeserta: Number(formData.jumlahPeserta),
      kelompok: session.kelompok || formData.kelompok
    });

    setIsCreateOpen(false);
    // Reset Form
    setFormData({
      tanggal: staticToday,
      namaKegiatan: '',
      lokasiKegiatan: '',
      waktuKegiatan: '08:00 - 12:00',
      sasaranKegiatan: '',
      jumlahPeserta: 10,
      hasilKegiatan: '',
      kendala: '',
      solusi: '',
      dokumenPendukung: '',
      kelompok: session.kelompok || KELOMPOK_LIST[0]
    });
    setUploadedFileName('');
    alert('Laporan harian berhasil dikirim ke dosen pembimbing (DPL) untuk divalidasi!');
  };

  const openValidateModal = (l: LaporanHarian) => {
    setSelectedLaporan(l);
    setValidStatus(l.statusValidasi);
    setCatatanDpl(l.catatanDpl || '');
    setIsValidateOpen(true);
  };

  const handleValidationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedLaporan) {
      onValidateLaporan(selectedLaporan.id, validStatus, catatanDpl);
      setIsValidateOpen(false);
      alert('Status validasi laporan harian dan catatan bimbingan berhasil disimpan!');
    }
  };

  const openDetailModal = (l: LaporanHarian) => {
    setSelectedLaporan(l);
    setIsDetailOpen(true);
  };

  // Scope listing based on role
  const scopedLaporanList = useMemo(() => {
    return laporanList.filter(l => {
      if (session.role === 'ketua' || session.role === 'mahasiswa') {
        if (session.kelompok && l.kelompok !== session.kelompok) return false;
      }
      return true;
    });
  }, [laporanList, session]);

  // Apply search and filter
  const filteredLaporan = useMemo(() => {
    return scopedLaporanList.filter(l => {
      const matchesDate = filterDate === '' || l.tanggal === filterDate;
      const matchesKelompok = filterKelompok === '' || l.kelompok === filterKelompok;
      const matchesStatus = filterStatus === '' || l.statusValidasi === filterStatus;
      const matchesSearch = searchQuery === '' || 
        l.namaKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.hasilKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.kendala.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesDate && matchesKelompok && matchesStatus && matchesSearch;
    });
  }, [scopedLaporanList, filterDate, filterKelompok, filterStatus, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Laporan Harian Kelompok</h1>
          <p className="text-slate-500 text-sm">
            Pantau dan laporkan agenda kegiatan harian, partisipasi warga, serta kendala lapangan yang membutuhkan tindak lanjut.
          </p>
        </div>
        
        {canSubmit && (
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#1E3A8A] hover:bg-blue-850 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus size={14} />
            Kirim Laporan Harian
          </button>
        )}
      </div>

      {/* Stats Cards of Report Validation */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-2.5 bg-slate-50 text-slate-500 rounded-lg">
            <ClipboardCheck size={18} />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] uppercase font-bold">Total Laporan</p>
            <p className="text-base font-bold text-slate-800">{scopedLaporanList.length} Laporan</p>
          </div>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-100 p-3.5 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg">
            <CheckCircle size={18} />
          </div>
          <div>
            <p className="text-emerald-700 text-[10px] uppercase font-bold">Disetujui</p>
            <p className="text-base font-bold text-emerald-800">
              {scopedLaporanList.filter(l => l.statusValidasi === 'disetujui').length} Laporan
            </p>
          </div>
        </div>

        <div className="bg-amber-50/50 border border-amber-100 p-3.5 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-amber-100 text-amber-700 rounded-lg">
            <AlertCircle size={18} />
          </div>
          <div>
            <p className="text-amber-700 text-[10px] uppercase font-bold">Perlu Revisi</p>
            <p className="text-base font-bold text-amber-800">
              {scopedLaporanList.filter(l => l.statusValidasi === 'perlu direvisi').length} Laporan
            </p>
          </div>
        </div>

        <div className="bg-blue-50/50 border border-blue-100 p-3.5 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg">
            <HelpCircle size={18} />
          </div>
          <div>
            <p className="text-blue-700 text-[10px] uppercase font-bold">Belum Ditinjau</p>
            <p className="text-base font-bold text-blue-800">
              {scopedLaporanList.filter(l => l.statusValidasi === 'belum ditinjau').length} Laporan
            </p>
          </div>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
            <input 
              type="text" 
              placeholder="Cari kegiatan, kendala, dll..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            />
          </div>

          {/* Date */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5">
            <Calendar size={12} className="text-slate-400" />
            <input 
              type="date" 
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="bg-transparent border-none text-xs font-medium outline-none text-slate-700 w-full py-1.5"
            />
          </div>

          {/* Group */}
          {(session.role === 'admin' || session.role === 'dpl') ? (
            <div>
              <select 
                value={filterKelompok}
                onChange={(e) => setFilterKelompok(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none text-slate-700"
              >
                <option value="">Semua Kelompok</option>
                {KELOMPOK_LIST.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          ) : (
            <div className="bg-slate-50 border rounded-lg px-3 py-2 text-xs text-slate-500 font-medium">
              Kelompok: {session.kelompok || 'Kelompok 01'}
            </div>
          )}

          {/* Status */}
          <div>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none text-slate-700"
            >
              <option value="">Semua Validasi</option>
              <option value="belum ditinjau">Belum Ditinjau</option>
              <option value="sudah ditinjau">Sudah Ditinjau</option>
              <option value="perlu direvisi">Perlu Direvisi</option>
              <option value="disetujui">Disetujui</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Listing Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        {filteredLaporan.length === 0 ? (
          <div className="text-center py-16 bg-white">
            <FileText className="mx-auto text-slate-300 mb-2" size={40} />
            <p className="text-slate-500 text-sm font-medium">Laporan Harian Kosong</p>
            <p className="text-slate-400 text-xs">Belum ada dokumen laporan harian masuk yang cocok dengan kriteria filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[10px] uppercase tracking-wider">
                  <th className="p-4">Kelompok & Tanggal</th>
                  <th className="p-4">Nama Kegiatan & Waktu</th>
                  <th className="p-4">Lokasi & Target</th>
                  <th className="p-4">Kendala Lapangan</th>
                  <th className="p-4">Dokumen Pendukung</th>
                  <th className="p-4">Status Validasi</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredLaporan.map((l) => {
                  const statusBadges = {
                    'belum ditinjau': 'bg-slate-100 text-slate-600 border-slate-200',
                    'sudah ditinjau': 'bg-blue-50 text-blue-700 border-blue-100',
                    'perlu direvisi': 'bg-amber-50 text-amber-700 border-amber-100',
                    disetujui: 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  };

                  return (
                    <tr key={l.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Group and Date */}
                      <td className="p-4 whitespace-nowrap">
                        <span className="inline-block bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md font-bold mb-1">
                          {l.kelompok}
                        </span>
                        <div className="text-slate-600 font-semibold flex items-center gap-1">
                          <Calendar size={11} className="text-slate-400" />
                          {l.tanggal}
                        </div>
                      </td>

                      {/* Title & timing */}
                      <td className="p-4">
                        <div className="font-bold text-slate-800 text-sm line-clamp-2 leading-snug">{l.namaKegiatan}</div>
                        <div className="text-slate-400 text-[10px] mt-1 flex items-center gap-1">
                          <Clock size={11} /> {l.waktuKegiatan}
                        </div>
                      </td>

                      {/* Location & target */}
                      <td className="p-4">
                        <div className="text-slate-700 font-medium truncate max-w-[150px]" title={l.lokasiKegiatan}>
                          {l.lokasiKegiatan}
                        </div>
                        <div className="text-slate-400 text-[10px] mt-0.5 flex items-center gap-1">
                          <Users size={11} /> {l.jumlahPeserta} Warga terlibat
                        </div>
                      </td>

                      {/* Challenges field */}
                      <td className="p-4">
                        {l.kendala ? (
                          <div>
                            <p className="text-amber-800 text-[10px] font-bold">Kendala:</p>
                            <p className="text-slate-500 text-[10px] line-clamp-2 italic">"{l.kendala}"</p>
                          </div>
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                            Tidak ada kendala
                          </span>
                        )}
                      </td>

                      {/* Attachment */}
                      <td className="p-4">
                        {l.dokumenPendukung ? (
                          <a 
                            href="#" 
                            onClick={(e) => { e.preventDefault(); alert(`Mengunduh berkas: ${l.dokumenPendukung}`); }}
                            className="inline-flex items-center gap-1 text-[10px] text-blue-700 font-bold bg-blue-50/70 border border-blue-100 px-2.5 py-1 rounded-md hover:bg-blue-100 transition-colors"
                          >
                            <Paperclip size={11} />
                            <span className="truncate max-w-[100px]">{l.dokumenPendukung}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400 text-[10px] italic">Tidak ada</span>
                        )}
                      </td>

                      {/* Validasi Status */}
                      <td className="p-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border ${statusBadges[l.statusValidasi]}`}>
                          {l.statusValidasi}
                        </span>
                        {l.catatanDpl && (
                          <div className="text-[9px] text-slate-400 italic mt-1 max-w-[120px] truncate" title={l.catatanDpl}>
                            "{l.catatanDpl}"
                          </div>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => openDetailModal(l)}
                            className="text-[10px] text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 font-bold px-2 py-1 rounded-md transition-colors cursor-pointer"
                          >
                            Lihat Detail
                          </button>

                          {canValidate && (
                            <button 
                              onClick={() => openValidateModal(l)}
                              className="text-[10px] bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold px-2 py-1 rounded-md shadow-2xs transition-colors cursor-pointer"
                            >
                              Validasi
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Write Daily Report Modal */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">Kirim Laporan Harian KKN Baru</h3>
                <button 
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body Form */}
              <form onSubmit={handleFormSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tanggal Kegiatan *</label>
                    <input 
                      type="date" 
                      name="tanggal"
                      required
                      value={formData.tanggal}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Waktu Pelaksanaan (Jam) *</label>
                    <input 
                      type="text" 
                      name="waktuKegiatan"
                      required
                      placeholder="Contoh: 08:00 - 12:00 WITA"
                      value={formData.waktuKegiatan}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama / Judul Kegiatan *</label>
                    <input 
                      type="text" 
                      name="namaKegiatan"
                      required
                      placeholder="Contoh: Pembinaan Ibu PKK Memasak PMT Gizi"
                      value={formData.namaKegiatan}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Lokasi Kegiatan Spesifik *</label>
                    <input 
                      type="text" 
                      name="lokasiKegiatan"
                      required
                      placeholder="Contoh: Posyandu Balai Desa"
                      value={formData.lokasiKegiatan}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Sasaran Khalayak *</label>
                    <input 
                      type="text" 
                      name="sasaranKegiatan"
                      required
                      placeholder="Contoh: Ibu-ibu PKK Samboja"
                      value={formData.sasaranKegiatan}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Jumlah Warga/Warga Terlibat *</label>
                    <input 
                      type="number" 
                      name="jumlahPeserta"
                      required
                      min={1}
                      value={formData.jumlahPeserta}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Hasil Kegiatan Lapangan *</label>
                  <textarea 
                    name="hasilKegiatan"
                    required
                    rows={2}
                    placeholder="Tuliskan poin-poin keberhasilan kegiatan harian ini secara detail..."
                    value={formData.hasilKegiatan}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Kendala Lapangan (Jika ada)</label>
                    <input 
                      type="text" 
                      name="kendala"
                      placeholder="Contoh: Genset mati mendadak saat acara"
                      value={formData.kendala}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Solusi yang Diterapkan</label>
                    <input 
                      type="text" 
                      name="solusi"
                      placeholder="Contoh: Meminjam aki mobil warga sekitar"
                      value={formData.solusi}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Supporting document file upload */}
                <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                  <span className="text-[10px] font-bold text-slate-700 block mb-1">Unggah Dokumen Pendukung KKN</span>
                  <p className="text-[9px] text-slate-400 mb-2">Unggah kuesioner, absensi warga, surat jalan atau materi PDF / DOCX pendukung.</p>
                  
                  {uploadedFileName ? (
                    <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-3 py-1 rounded-lg border border-emerald-100">
                      <FileCheck size={12} />
                      {uploadedFileName}
                      <X size={10} className="cursor-pointer text-emerald-500 ml-1.5" onClick={() => setUploadedFileName('')} />
                    </div>
                  ) : (
                    <label className="inline-block bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] px-3.5 py-1.5 rounded-lg shadow-2xs cursor-pointer transition-colors">
                      {isUploading ? 'Sedang mengunggah...' : 'Pilih Berkas Dokumen'}
                      <input 
                        type="file" 
                        accept=".pdf,.doc,.docx,.xls,.xlsx" 
                        onChange={handleFileUpload}
                        className="hidden" 
                      />
                    </label>
                  )}
                </div>

                {/* Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-xs bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Kirim Laporan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Validation Modal for DPL/Admin */}
      <AnimatePresence>
        {isValidateOpen && selectedLaporan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">Validasi Laporan Harian Kelompok</h3>
                <button 
                  onClick={() => setIsValidateOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleValidationSubmit} className="p-5 space-y-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Judul Kegiatan:</p>
                  <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedLaporan.namaKegiatan}</p>
                  <p className="text-slate-500 text-[11px] mt-1">Dikirim oleh: <strong className="text-slate-700">{selectedLaporan.kelompok}</strong> ({selectedLaporan.tanggal})</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Putusan Validasi Laporan *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['belum ditinjau', 'sudah ditinjau', 'perlu direvisi', 'disetujui'] as ValidasiStatus[]).map(st => {
                      const colors = {
                        'belum ditinjau': 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100',
                        'sudah ditinjau': 'border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100',
                        'perlu direvisi': 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100',
                        disetujui: 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                      };
                      const activeColors = {
                        'belum ditinjau': 'border-slate-500 bg-slate-500 text-white shadow-sm',
                        'sudah ditinjau': 'border-blue-500 bg-blue-500 text-white shadow-sm',
                        'perlu direvisi': 'border-amber-500 bg-amber-500 text-white shadow-sm',
                        disetujui: 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                      };
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setValidStatus(st)}
                          className={`border text-[9px] py-2 rounded-lg font-bold text-center capitalize transition-all cursor-pointer ${
                            validStatus === st ? activeColors[st] : colors[st]
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Berikan Saran Pembimbing / Catatan DPL *</label>
                  <textarea 
                    required
                    rows={4}
                    value={catatanDpl}
                    onChange={(e) => setCatatanDpl(e.target.value)}
                    placeholder="Tuliskan bimbingan bapak/ibu dosen. Contoh: Laporan sudah komprehensif, silakan dilanjutkan ke tahap program UMKM berikutnya."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsValidateOpen(false)}
                    className="px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-xs bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Kirim Hasil Validasi
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Detail Laporan Expanded Modal */}
      <AnimatePresence>
        {isDetailOpen && selectedLaporan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-800">
                  <FileText className="text-blue-700" size={18} />
                  <h3 className="font-bold text-slate-800 text-sm">Rincian Laporan Harian Lapangan</h3>
                </div>
                <button 
                  onClick={() => setIsDetailOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Detail Content */}
              <div className="p-6 space-y-4 overflow-y-auto text-xs text-slate-700">
                <div className="flex flex-wrap items-center justify-between border-b pb-3 gap-2">
                  <div>
                    <span className="inline-block bg-blue-100 text-blue-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                      {selectedLaporan.kelompok}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Calendar size={12} /> {selectedLaporan.tanggal} | <Clock size={12} /> {selectedLaporan.waktuKegiatan}
                    </p>
                  </div>

                  <span className="bg-slate-100 text-slate-800 border font-bold text-[10px] px-3 py-1 rounded-lg">
                    {selectedLaporan.statusValidasi.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{selectedLaporan.namaKegiatan}</h4>
                    <p className="text-slate-500 mt-0.5 font-medium">Lokasi: {selectedLaporan.lokasiKegiatan}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border">
                    <div>
                      <p className="font-bold text-slate-500 uppercase text-[9px]">Sasaran Khalayak:</p>
                      <p className="font-semibold text-slate-800 text-[11px] mt-0.5">{selectedLaporan.sasaranKegiatan}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-500 uppercase text-[9px]">Jumlah Partisipan Warga:</p>
                      <p className="font-semibold text-slate-800 text-[11px] mt-0.5">{selectedLaporan.jumlahPeserta} Orang</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">Hasil Capaian Kegiatan:</p>
                    <p className="leading-relaxed bg-blue-50/20 p-3 rounded-lg border border-blue-100/40 text-slate-600">
                      {selectedLaporan.hasilKegiatan}
                    </p>
                  </div>

                  {selectedLaporan.kendala && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-amber-50/30 p-3 rounded-lg border border-amber-100">
                      <div>
                        <p className="font-bold text-amber-800 uppercase text-[9px] flex items-center gap-1">
                          <AlertCircle size={10} /> Kendala Lapangan:
                        </p>
                        <p className="text-slate-600 mt-0.5">"{selectedLaporan.kendala}"</p>
                      </div>
                      <div>
                        <p className="font-bold text-emerald-800 uppercase text-[9px] flex items-center gap-1">
                          <CheckCircle size={10} /> Solusi yang Ditempuh:
                        </p>
                        <p className="text-slate-600 mt-0.5">"{selectedLaporan.solusi}"</p>
                      </div>
                    </div>
                  )}

                  {/* DPL Catatan if any */}
                  {selectedLaporan.catatanDpl && (
                    <div className="bg-blue-50/40 border border-blue-100 p-3.5 rounded-lg">
                      <p className="font-bold text-blue-800 uppercase text-[9px] flex items-center gap-1">
                        <MessageSquare size={10} /> Catatan Bimbingan / Arahan DPL:
                      </p>
                      <p className="text-slate-700 italic mt-1 leading-relaxed">
                        "{selectedLaporan.catatanDpl}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer close */}
                <div className="pt-4 border-t flex justify-end">
                  <button 
                    onClick={() => setIsDetailOpen(false)}
                    className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Tutup Detail
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
