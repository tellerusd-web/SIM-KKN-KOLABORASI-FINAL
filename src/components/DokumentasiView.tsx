/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Image, 
  Video, 
  FileCheck, 
  Plus, 
  Filter, 
  Calendar, 
  MapPin, 
  User, 
  X, 
  Paperclip,
  Eye,
  Trash2,
  FolderOpen
} from 'lucide-react';
import { Dokumentasi, DokumentasiKategori, UserSession } from '../types';
import { KELOMPOK_LIST, LOKASI_LIST } from '../data/initialData';

interface DokumentasiViewProps {
  dokumentasiList: Dokumentasi[];
  session: UserSession;
  onAddDokumentasi: (dok: Omit<Dokumentasi, 'id'>) => void;
  onDeleteDokumentasi: (id: string) => void;
}

export default function DokumentasiView({
  dokumentasiList,
  session,
  onAddDokumentasi,
  onDeleteDokumentasi
}: DokumentasiViewProps) {
  
  // Filtering states
  const [filterKelompok, setFilterKelompok] = useState('');
  const [filterKategori, setFilterKategori] = useState<string>('');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [activeMedia, setActiveMedia] = useState<Dokumentasi | null>(null);

  // Form states
  const staticToday = '2026-07-14';
  const [formData, setFormData] = useState({
    namaKegiatan: '',
    tanggalKegiatan: staticToday,
    kategori: 'foto' as DokumentasiKategori,
    lokasi: LOKASI_LIST[0],
    keterangan: '',
    fileUrl: '',
    fileName: '',
    kelompok: session.kelompok || KELOMPOK_LIST[0]
  });

  const [simulatedPreview, setSimulatedPreview] = useState('');

  // Handle local image upload simulation
  const handleLocalImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, fileName: file.name }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setSimulatedPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaKegiatan || !formData.keterangan) {
      alert('Mohon isi field wajib: nama kegiatan dan keterangan!');
      return;
    }

    // Default stock photos if no file uploaded
    const defaultMedia = {
      foto: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=60',
      video: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=60',
      dokumen: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=600&auto=format&fit=crop&q=60'
    };

    onAddDokumentasi({
      namaKegiatan: formData.namaKegiatan,
      tanggalKegiatan: formData.tanggalKegiatan,
      kelompok: session.kelompok || formData.kelompok,
      lokasi: formData.lokasi.split(',')[0], // Use short location
      kategori: formData.kategori,
      fileUrl: simulatedPreview || defaultMedia[formData.kategori],
      fileName: formData.fileName || `kegiatan_${formData.kategori}_${Date.now()}.png`,
      keterangan: formData.keterangan,
      namaPengunggah: session.name || 'Mahasiswa KKN'
    });

    setIsUploadOpen(false);
    // Reset form
    setFormData({
      namaKegiatan: '',
      tanggalKegiatan: staticToday,
      kategori: 'foto',
      lokasi: LOKASI_LIST[0],
      keterangan: '',
      fileUrl: '',
      fileName: '',
      kelompok: session.kelompok || KELOMPOK_LIST[0]
    });
    setSimulatedPreview('');
    alert('Dokumentasi kegiatan berhasil diunggah dan ditambahkan ke galeri KKN!');
  };

  // Scope lists based on logged in user role (Ketua & Mahasiswa see their group, Admin/DPL see all)
  const scopedList = useMemo(() => {
    return dokumentasiList.filter(d => {
      if (session.role === 'ketua' || session.role === 'mahasiswa') {
        if (session.kelompok && d.kelompok !== session.kelompok) return false;
      }
      return true;
    });
  }, [dokumentasiList, session]);

  // Apply filters
  const filteredDokumentasi = useMemo(() => {
    return scopedList.filter(d => {
      const matchesKelompok = filterKelompok === '' || d.kelompok === filterKelompok;
      const matchesKategori = filterKategori === '' || d.kategori === filterKategori;
      const matchesDate = filterDate === '' || d.tanggalKegiatan === filterDate;
      const matchesSearch = searchQuery === '' || 
        d.namaKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.keterangan.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesKelompok && matchesKategori && matchesDate && matchesSearch;
    });
  }, [scopedList, filterKelompok, filterKategori, filterDate, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Galeri Dokumentasi KKN</h1>
          <p className="text-slate-500 text-sm">
            Kumpulan bukti visual, video promosi, dan berkas rilis digital hasil karya bakti mahasiswa KKN Kolaborasi.
          </p>
        </div>
        
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#1E3A8A] hover:bg-blue-850 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus size={14} />
          Unggah Dokumentasi
        </button>
      </div>

      {/* Filter and Search Box */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Keyword Search */}
          <div>
            <input 
              type="text" 
              placeholder="Cari berdasarkan nama kegiatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            />
          </div>

          {/* Group Filter */}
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
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-500 font-medium">
              Kelompok: {session.kelompok || 'Kelompok 01'}
            </div>
          )}

          {/* Category Filter */}
          <div>
            <select 
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none text-slate-700"
            >
              <option value="">Semua Kategori</option>
              <option value="foto">Foto</option>
              <option value="video">Video</option>
              <option value="dokumen">Dokumen</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-500">
            <Calendar size={12} className="shrink-0" />
            <input 
              type="date" 
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="bg-transparent border-none text-xs font-medium outline-none text-slate-700 w-full"
            />
          </div>
        </div>
      </div>

      {/* Masonry-Style Gallery Grid */}
      {filteredDokumentasi.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-100 rounded-xl shadow-xs">
          <FolderOpen className="mx-auto text-slate-300 mb-2" size={44} />
          <p className="text-slate-500 text-sm font-medium">Belum Ada Dokumentasi Kegiatan</p>
          <p className="text-slate-400 text-xs">Coba ubah filter atau mulailah mengunggah hasil dokumentasi perdana kelompok Anda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {filteredDokumentasi.map((d) => (
            <div 
              key={d.id}
              className="bg-white rounded-xl overflow-hidden border border-slate-100 hover:border-blue-700 shadow-2xs hover:shadow-xs group transition-all duration-300 flex flex-col justify-between"
            >
              {/* Media Preview Box */}
              <div className="relative aspect-video bg-slate-100 overflow-hidden shrink-0">
                <img 
                  src={d.fileUrl} 
                  alt={d.namaKegiatan} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                />
                
                {/* Category Badge Icon */}
                <span className="absolute top-2.5 left-2.5 bg-slate-900/70 text-white p-1.5 rounded-lg backdrop-blur-xs">
                  {d.kategori === 'foto' && <Image size={14} />}
                  {d.kategori === 'video' && <Video size={14} />}
                  {d.kategori === 'dokumen' && <FileCheck size={14} />}
                </span>

                {/* Group Tag */}
                <span className="absolute bottom-2.5 left-2.5 bg-blue-700/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                  {d.kelompok}
                </span>

                {/* Quick actions on hover */}
                <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button 
                    onClick={() => setActiveMedia(d)}
                    className="p-2 bg-white hover:bg-slate-100 text-blue-700 rounded-full shadow-md transition-colors cursor-pointer"
                    title="Pratinjau detail"
                  >
                    <Eye size={16} />
                  </button>
                  {session.role === 'admin' && (
                    <button 
                      onClick={() => {
                        if (confirm('Hapus item dokumentasi ini?')) {
                          onDeleteDokumentasi(d.id);
                        }
                      }}
                      className="p-2 bg-white hover:bg-red-50 text-red-600 rounded-full shadow-md transition-colors cursor-pointer"
                      title="Hapus dokumentasi"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Text Area */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-blue-700 transition-colors">
                    {d.namaKegiatan}
                  </h3>
                  <p className="text-slate-500 text-[11px] line-clamp-2 mt-1 leading-relaxed">
                    {d.keterangan}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1 truncate max-w-[120px]">
                    <User size={10} className="shrink-0" />
                    Oleh: {d.namaPengunggah.split(' ')[0]}
                  </span>
                  <span className="flex items-center gap-0.5 shrink-0">
                    <Calendar size={10} />
                    {d.tanggalKegiatan}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Media Modal */}
      <AnimatePresence>
        {isUploadOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">Unggah Dokumentasi Kegiatan</h3>
                <button 
                  onClick={() => setIsUploadOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

               {/* Form */}
              <form onSubmit={handleFormSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama / Judul Kegiatan *</label>
                  <input 
                    type="text" 
                    name="namaKegiatan"
                    required
                    placeholder="Contoh: Mengajar Matematika di SDN 012"
                    value={formData.namaKegiatan}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Kategori File *</label>
                    <select 
                      name="kategori"
                      value={formData.kategori}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="foto">Foto Lapangan</option>
                      <option value="video">Video Teaser/Dokumentasi</option>
                      <option value="dokumen">Bahan Ajar / Laporan PDF</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tanggal Kegiatan *</label>
                    <input 
                      type="date" 
                      name="tanggalKegiatan"
                      required
                      value={formData.tanggalKegiatan}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Lokasi KKN Posko</label>
                    <select 
                      name="lokasi"
                      value={formData.lokasi}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      {LOKASI_LIST.map(l => <option key={l} value={l}>{l.split(',')[0]}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Keterangan Gambar / Deskripsi Singkat *</label>
                  <textarea 
                    name="keterangan"
                    required
                    rows={3}
                    placeholder="Berikan deskripsi singkat untuk takarir (caption) dokumentasi kegiatan ini..."
                    value={formData.keterangan}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none resize-none"
                  />
                </div>

                {/* Simulated file selector */}
                <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                  <span className="text-[10px] font-bold text-slate-700 block mb-1">Pilih File Dokumentasi</span>
                  <p className="text-[9px] text-slate-400 mb-2.5">Mendukung format gambar JPEG/PNG atau video pendek.</p>
                  
                  {simulatedPreview ? (
                    <div className="relative w-36 h-24 rounded-lg overflow-hidden mx-auto border shadow-xs mb-2">
                      <img src={simulatedPreview} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => { setSimulatedPreview(''); setFormData(prev => ({ ...prev, fileName: '' })); }}
                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full hover:bg-red-700"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ) : (
                    <label className="inline-block bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] px-3.5 py-1.5 rounded-lg shadow-2xs cursor-pointer transition-colors">
                      Pilih Berkas Media
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleLocalImage} 
                        className="hidden" 
                      />
                    </label>
                  )}
                  {formData.fileName && (
                    <p className="text-[9px] text-slate-500 font-mono mt-1">{formData.fileName}</p>
                  )}
                </div>

                {/* Footer buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsUploadOpen(false)}
                    className="px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-xs bg-[#1E3A8A] hover:bg-blue-850 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Unggah Dokumentasi
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Media Detail Fullscreen Modal overlay */}
      <AnimatePresence>
        {activeMedia && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {activeMedia.kategori}
                </span>
                <button 
                  onClick={() => setActiveMedia(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4">
                <div className="aspect-video bg-slate-100 rounded-xl overflow-hidden border">
                  <img src={activeMedia.fileUrl} alt={activeMedia.namaKegiatan} className="w-full h-full object-cover" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-slate-900 text-sm">{activeMedia.namaKegiatan}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{activeMedia.keterangan}</p>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 border-t text-[10px] text-slate-500 font-semibold bg-slate-50 p-2.5 rounded-lg border">
                  <div className="flex items-center gap-1.5">
                    <User size={12} className="text-slate-400" />
                    <span>PJ: {activeMedia.namaPengunggah}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar size={12} className="text-slate-400" />
                    <span>{activeMedia.tanggalKegiatan}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={12} className="text-slate-400" />
                    <span>Posko: {activeMedia.kelompok}</span>
                  </div>
                </div>

                {activeMedia.catatanDpl && (
                  <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-xs text-slate-700">
                    <strong className="text-amber-800">Catatan/Validasi DPL:</strong> {activeMedia.catatanDpl}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 bg-slate-50 border-t flex justify-end">
                <button 
                  onClick={() => setActiveMedia(null)}
                  className="px-5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
