/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderHeart, 
  Plus, 
  Edit, 
  Trash2, 
  MessageSquareCode, 
  Sparkles, 
  Filter, 
  X, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  Compass, 
  BookOpen, 
  LineChart,
  User,
  HeartHandshake
} from 'lucide-react';
import { ProgramKerja, ProgjaBidang, ProgjaStatus, UserSession } from '../types';
import { BIDANG_LIST, KELOMPOK_LIST } from '../data/initialData';

interface ProgjaViewProps {
  progjaList: ProgramKerja[];
  session: UserSession;
  onAddProgja: (progja: Omit<ProgramKerja, 'id' | 'catatanDpl'>) => void;
  onEditProgja: (id: string, progja: Partial<ProgramKerja>) => void;
  onDeleteProgja: (id: string) => void;
}

export default function ProgjaView({
  progjaList,
  session,
  onAddProgja,
  onEditProgja,
  onDeleteProgja
}: ProgjaViewProps) {
  
  // Filters
  const [filterKelompok, setFilterKelompok] = useState('');
  const [filterBidang, setFilterBidang] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals control
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDplModalOpen, setIsDplModalOpen] = useState(false);
  const [selectedProgja, setSelectedProgja] = useState<ProgramKerja | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    namaProgram: '',
    bidang: BIDANG_LIST[0],
    tujuan: '',
    sasaran: '',
    lokasi: '',
    tanggalRencana: '',
    penanggungJawab: '',
    mitra: '',
    status: 'berencana' as ProgjaStatus,
    kelompok: session.kelompok || KELOMPOK_LIST[0]
  });

  // DPL feedback field
  const [dplNotes, setDplNotes] = useState('');
  const [dplStatus, setDplStatus] = useState<ProgjaStatus>('berencana');

  // Permissions
  const canCreate = session.role === 'admin' || session.role === 'ketua';
  const canGiveFeedback = session.role === 'admin' || session.role === 'dpl';

  // Scoped list
  const scopedList = useMemo(() => {
    return progjaList.filter(p => {
      // Role scope restriction
      if (session.role === 'dpl') {
        // DPL sees programs of their bimbingan. Let's show everything to Admin/DPL by default, 
        // but let's filter if DPL is specific.
        return true;
      } else if (session.role === 'ketua' || session.role === 'mahasiswa') {
        if (session.kelompok && p.kelompok !== session.kelompok) return false;
      }
      return true;
    });
  }, [progjaList, session]);

  // Filtered list
  const filteredProgja = useMemo(() => {
    return scopedList.filter(p => {
      const matchesKelompok = filterKelompok === '' || p.kelompok === filterKelompok;
      const matchesBidang = filterBidang === '' || p.bidang === filterBidang;
      const matchesStatus = filterStatus === '' || p.status === filterStatus;
      const matchesSearch = searchQuery === '' || 
        p.namaProgram.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.penanggungJawab.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.lokasi.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesKelompok && matchesBidang && matchesStatus && matchesSearch;
    });
  }, [scopedList, filterKelompok, filterBidang, filterStatus, searchQuery]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaProgram || !formData.penanggungJawab || !formData.tujuan) {
      alert('Mohon lengkapi field wajib program kerja!');
      return;
    }

    onAddProgja({
      ...formData,
      kelompok: session.kelompok || formData.kelompok
    });
    
    setIsFormOpen(false);
    // Reset form
    setFormData({
      namaProgram: '',
      bidang: BIDANG_LIST[0],
      tujuan: '',
      sasaran: '',
      lokasi: '',
      tanggalRencana: '',
      penanggungJawab: '',
      mitra: '',
      status: 'berencana',
      kelompok: session.kelompok || KELOMPOK_LIST[0]
    });
  };

  const openDplNotesModal = (p: ProgramKerja) => {
    setSelectedProgja(p);
    setDplNotes(p.catatanDpl || '');
    setDplStatus(p.status);
    setIsDplModalOpen(true);
  };

  const handleDplNotesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProgja) {
      onEditProgja(selectedProgja.id, {
        catatanDpl: dplNotes,
        status: dplStatus
      });
      setIsDplModalOpen(false);
      alert('Tanggapan DPL dan status validasi program berhasil diperbarui!');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Program Kerja Kelompok (Progja)</h1>
          <p className="text-slate-500 text-sm">
            Rancang program kerja KKN, tetapkan sasaran, bidang, dan evaluasi hasil bimbingan DPL secara real-time.
          </p>
        </div>
        
        {canCreate && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#1E3A8A] hover:bg-blue-850 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus size={14} />
            Tambah Program Kerja
          </button>
        )}
      </div>

      {/* Quick Category Summary Row */}
      <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/60 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-start gap-2.5">
          <BookOpen className="text-blue-700 shrink-0 mt-0.5" size={16} />
          <div>
            <h3 className="text-xs font-bold text-slate-700">10 Bidang Kategori Unggulan</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Mencakup Pendidikan, Ekonomi/UMKM, Kesehatan, Lingkungan, Administrasi Desa, hingga Literasi Digital yang relevan untuk Kaltim.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Sparkles className="text-blue-700 shrink-0 mt-0.5" size={16} />
          <div>
            <h3 className="text-xs font-bold text-slate-700">Validasi & Catatan DPL</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              DPL mendampingi secara berkala dengan menyunting status serta memberikan arahan teknis agar program kerja tepat sasaran.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <LineChart className="text-blue-700 shrink-0 mt-0.5" size={16} />
          <div>
            <h3 className="text-xs font-bold text-slate-700">Pemantauan Progres Real-Time</h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Presentasi kemajuan berjalan otomatis mendeteksi seberapa banyak program kerja kelompok yang telah diselesaikan.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search bar */}
          <div>
            <input 
              type="text" 
              placeholder="Cari nama progja, penanggung jawab..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            />
          </div>

          {/* Group Filter */}
          {(session.role === 'admin' || session.role === 'dpl') && (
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
          )}

          {/* Bidang Filter */}
          <div className={session.role === 'ketua' || session.role === 'mahasiswa' ? 'sm:col-span-1' : ''}>
            <select 
              value={filterBidang}
              onChange={(e) => setFilterBidang(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none text-slate-700"
            >
              <option value="">Semua Kategori Bidang</option>
              {BIDANG_LIST.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none text-slate-700"
            >
              <option value="">Semua Status</option>
              <option value="berencana">Berencana</option>
              <option value="berjalan">Berjalan</option>
              <option value="selesai">Selesai</option>
              <option value="tertunda">Tertunda</option>
            </select>
          </div>
        </div>
      </div>

      {/* Program Kerja Grid/Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        {filteredProgja.length === 0 ? (
          <div className="text-center py-16">
            <FolderHeart className="mx-auto text-slate-300 mb-2" size={40} />
            <p className="text-slate-500 text-sm font-medium">Belum Ada Program Kerja Terdaftar</p>
            <p className="text-slate-400 text-xs">Ubah filter saringan atau klik "Tambah Program Kerja" untuk mulai mendaftarkan.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[10px] uppercase tracking-wider">
                  <th className="p-4">Kelompok & Bidang</th>
                  <th className="p-4">Nama Program & Tujuan</th>
                  <th className="p-4">Sasaran & Mitra</th>
                  <th className="p-4">Rencana Mulai / Lokasi</th>
                  <th className="p-4">Penanggung Jawab</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Catatan DPL</th>
                  {canGiveFeedback && <th className="p-4 text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredProgja.map((p) => {
                  // status colors
                  const statusColors = {
                    berencana: 'bg-slate-100 text-slate-600 border-slate-200',
                    berjalan: 'bg-blue-50 text-blue-750 border-blue-100',
                    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                    tertunda: 'bg-amber-50 text-amber-700 border-amber-100'
                  };

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Group and Sector */}
                      <td className="p-4 whitespace-nowrap">
                        <span className="inline-block bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md font-bold mb-1">
                          {p.kelompok}
                        </span>
                        <p className="text-slate-400 font-medium text-[9px] uppercase tracking-wider block max-w-[120px] truncate" title={p.bidang}>
                          {p.bidang}
                        </p>
                      </td>

                      {/* Name & Target */}
                      <td className="p-4">
                        <div className="font-bold text-slate-800 text-sm max-w-[200px] leading-snug">{p.namaProgram}</div>
                        <p className="text-slate-400 text-[10px] mt-1 max-w-[200px] line-clamp-2" title={p.tujuan}>
                          Tujuan: {p.tujuan}
                        </p>
                      </td>

                      {/* Target Audience & Partners */}
                      <td className="p-4">
                        <p className="font-semibold text-slate-700">{p.sasaran}</p>
                        <p className="text-slate-400 text-[10px] mt-0.5">Mitra: {p.mitra || 'Karang Taruna'}</p>
                      </td>

                      {/* Plan date and venue */}
                      <td className="p-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-700 flex items-center gap-1">
                          <Clock size={11} className="text-slate-400" />
                          {p.tanggalRencana}
                        </div>
                        <div className="text-slate-400 text-[10px] mt-0.5 truncate max-w-[120px]" title={p.lokasi}>
                          Loc: {p.lokasi}
                        </div>
                      </td>

                      {/* PIC */}
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                          <User size={12} className="text-slate-400" />
                          {p.penanggungJawab}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="p-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border ${statusColors[p.status]}`}>
                          {p.status}
                        </span>
                      </td>

                      {/* DPL Notes column */}
                      <td className="p-4">
                        {p.catatanDpl ? (
                          <div className="bg-slate-50 border border-slate-100 p-2 rounded text-[10px] text-slate-600 max-w-[180px] line-clamp-3 leading-relaxed" title={p.catatanDpl}>
                            <strong className="text-blue-700">DPL:</strong> {p.catatanDpl}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Belum ada arahan DPL</span>
                        )}
                      </td>

                      {/* Feedback Edit Actions for DPL or Admin */}
                      {canGiveFeedback && (
                        <td className="p-4 text-center">
                          <button
                            onClick={() => openDplNotesModal(p)}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-750 rounded-lg transition-colors cursor-pointer"
                            title="Tanggapi & validasi program"
                          >
                            <MessageSquareCode size={14} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Program Kerja Input Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">Formulir Tambah Program Kerja KKN</h3>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleAddSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama Program Kerja KKN *</label>
                  <input 
                    type="text" 
                    name="namaProgram"
                    required
                    placeholder="Contoh: Pengajaran Bahasa Inggris Kreatif bagi Remaja Desa"
                    value={formData.namaProgram}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Kategori Bidang *</label>
                    <select 
                      name="bidang"
                      value={formData.bidang}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    >
                      {BIDANG_LIST.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Penanggung Jawab (PIC) *</label>
                    <input 
                      type="text" 
                      name="penanggungJawab"
                      required
                      placeholder="Nama Ketua / Anggota PJ"
                      value={formData.penanggungJawab}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mitra yang Terlibat</label>
                    <input 
                      type="text" 
                      name="mitra"
                      placeholder="Contoh: Puskesmas, Ibu PKK, Karang Taruna"
                      value={formData.mitra}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Rencana Tanggal Pelaksanaan *</label>
                    <input 
                      type="date" 
                      name="tanggalRencana"
                      required
                      value={formData.tanggalRencana}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Lokasi Rencana Kegiatan</label>
                    <input 
                      type="text" 
                      name="lokasi"
                      placeholder="Contoh: Balai Pertemuan RT 01"
                      value={formData.lokasi}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Status Awal</label>
                    <select 
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    >
                      <option value="berencana">Berencana</option>
                      <option value="berjalan">Berjalan</option>
                      <option value="selesai">Selesai</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Sasaran Kegiatan *</label>
                  <input 
                    type="text" 
                    name="sasaran"
                    required
                    placeholder="Contoh: Siswa PAUD / Pengrajin Lokal"
                    value={formData.sasaran}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tujuan Program Kerja *</label>
                  <textarea 
                    name="tujuan"
                    required
                    rows={2}
                    placeholder="Deskripsikan dampak positif yang ingin dicapai melalui program kerja ini."
                    value={formData.tujuan}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none resize-none"
                  />
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-xs bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Simpan Program Kerja
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DPL Response Feedback Modal */}
      <AnimatePresence>
        {isDplModalOpen && selectedProgja && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-blue-750 font-bold">
                  <HeartHandshake size={18} />
                  <h3 className="font-bold text-slate-800 text-sm">Validasi & Arahan DPL</h3>
                </div>
                <button 
                  onClick={() => setIsDplModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleDplNotesSubmit} className="p-5 space-y-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Judul Program Kerja:</p>
                  <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedProgja.namaProgram}</p>
                  <p className="text-slate-500 text-[11px] mt-1">Diajukan oleh: <strong className="text-slate-700">{selectedProgja.kelompok}</strong> (PJ: {selectedProgja.penanggungJawab})</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">Validasi Status Program</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['berencana', 'berjalan', 'selesai', 'tertunda'] as ProgjaStatus[]).map(st => {
                      const colors = {
                        berencana: 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100',
                        berjalan: 'border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100',
                        selesai: 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100',
                        tertunda: 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100'
                      };
                      const activeColors = {
                        berencana: 'border-slate-500 bg-slate-500 text-white shadow-sm',
                        berjalan: 'border-blue-500 bg-blue-600 text-white shadow-sm',
                        selesai: 'border-emerald-500 bg-emerald-500 text-white shadow-sm',
                        tertunda: 'border-amber-500 bg-amber-500 text-white shadow-sm'
                      };
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setDplStatus(st)}
                          className={`border text-[10px] py-1.5 rounded-lg font-bold text-center capitalize transition-all cursor-pointer ${
                            dplStatus === st ? activeColors[st] : colors[st]
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Berikan Arahan Pembimbing / Catatan DPL *</label>
                  <textarea 
                    required
                    rows={4}
                    value={dplNotes}
                    onChange={(e) => setDplNotes(e.target.value)}
                    placeholder="Berikan arahan, saran kemitraan, atau instruksi langkah penyesuaian lapangan..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsDplModalOpen(false)}
                    className="px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-xs bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Simpan Catatan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
