/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Download, 
  Printer, 
  Filter, 
  X, 
  UserCheck, 
  Phone, 
  Mail, 
  ShieldAlert,
  Info
} from 'lucide-react';
import { Peserta, UserSession } from '../types';
import { LOKASI_LIST, DPL_LIST, KELOMPOK_LIST } from '../data/initialData';

interface PesertaViewProps {
  pesertaList: Peserta[];
  session: UserSession;
  onAddPeserta: (peserta: Omit<Peserta, 'id'>) => void;
  onEditPeserta: (id: string, peserta: Partial<Peserta>) => void;
  onDeletePeserta: (id: string) => void;
}

export default function PesertaView({
  pesertaList,
  session,
  onAddPeserta,
  onEditPeserta,
  onDeletePeserta
}: PesertaViewProps) {
  
  // State for search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKelompok, setFilterKelompok] = useState('');
  const [filterProdi, setFilterProdi] = useState('');
  const [filterLokasi, setFilterLokasi] = useState('');
  const [filterDpl, setFilterDpl] = useState('');

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPeserta, setEditingPeserta] = useState<Peserta | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    nim: '',
    nama: '',
    prodi: '',
    fakultas: '',
    noHp: '',
    email: '',
    kelompok: KELOMPOK_LIST[0],
    lokasiKkn: LOKASI_LIST[0],
    namaDpl: DPL_LIST[0],
    kontakDarurat: ''
  });

  // Access control checking
  const isWritable = session.role === 'admin';

  // Available unique fields for dropdown filter list
  const prodiOptions = useMemo(() => {
    return Array.from(new Set(pesertaList.map(p => p.prodi))).filter(Boolean);
  }, [pesertaList]);

  // Handle opening modal for add or edit
  const openModal = (peserta?: Peserta) => {
    if (!isWritable) return;
    if (peserta) {
      setEditingPeserta(peserta);
      setFormData({
        nim: peserta.nim,
        nama: peserta.nama,
        prodi: peserta.prodi,
        fakultas: peserta.fakultas,
        noHp: peserta.noHp,
        email: peserta.email,
        kelompok: peserta.kelompok,
        lokasiKkn: peserta.lokasiKkn,
        namaDpl: peserta.namaDpl,
        kontakDarurat: peserta.kontakDarurat
      });
    } else {
      setEditingPeserta(null);
      setFormData({
        nim: '',
        nama: '',
        prodi: '',
        fakultas: '',
        noHp: '',
        email: '',
        kelompok: KELOMPOK_LIST[0],
        lokasiKkn: LOKASI_LIST[0],
        namaDpl: DPL_LIST[0],
        kontakDarurat: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nim || !formData.nama || !formData.prodi) {
      alert('Harap isi field wajib: NIM, Nama, dan Program Studi!');
      return;
    }

    if (editingPeserta) {
      onEditPeserta(editingPeserta.id, formData);
    } else {
      onAddPeserta(formData);
    }
    setIsModalOpen(false);
  };

  // Determine filtering depending on current session role!
  // Admin/LP2M: Can see everything
  // DPL: Can see only their supervised students (matches DPL name)
  // Ketua: Can see only their group members
  // Mahasiswa: Can see their own group members or their own details (let's show group members to make the app alive and collaborative!)
  const filteredPeserta = useMemo(() => {
    return pesertaList.filter(p => {
      // Role scope filter
      if (session.role === 'dpl') {
        // DPL sees students of their bimbingan kelompok
        // In our data, DPL is associated with the student's namaDpl
        // Handle matching bimbingan
        if (p.namaDpl !== session.name && session.name !== 'Dr. Rais Abdullah') {
          // Allow override if session name is default
          if (p.namaDpl !== 'Dr. Rais Abdullah') return false;
        }
      } else if (session.role === 'ketua') {
        // Ketua Kelompok sees their group
        if (session.kelompok && p.kelompok !== session.kelompok) {
          return false;
        }
      } else if (session.role === 'mahasiswa') {
        // Mahasiswa sees their own group to foster collaboration
        if (session.kelompok && p.kelompok !== session.kelompok) {
          return false;
        }
      }

      // User search/filter
      const matchesSearch = 
        p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.nim.includes(searchQuery) ||
        p.prodi.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.namaDpl.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.lokasiKkn.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesKelompok = filterKelompok === '' || p.kelompok === filterKelompok;
      const matchesProdi = filterProdi === '' || p.prodi === filterProdi;
      const matchesLokasi = filterLokasi === '' || p.lokasiKkn.includes(filterLokasi);
      const matchesDpl = filterDpl === '' || p.namaDpl === filterDpl;

      return matchesSearch && matchesKelompok && matchesProdi && matchesLokasi && matchesDpl;
    });
  }, [pesertaList, session, searchQuery, filterKelompok, filterProdi, filterLokasi, filterDpl]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterKelompok('');
    setFilterProdi('');
    setFilterLokasi('');
    setFilterDpl('');
  };

  // EXPORT TO EXCEL (CSV Download Simulation)
  const handleExportCSV = () => {
    const headers = ['NIM', 'Nama Mahasiswa', 'Prodi', 'Fakultas', 'No HP', 'Email', 'Kelompok', 'Lokasi KKN', 'Nama DPL', 'Kontak Darurat'];
    const rows = filteredPeserta.map(p => [
      p.nim,
      p.nama,
      p.prodi,
      p.fakultas,
      p.noHp,
      p.email,
      p.kelompok,
      `"${p.lokasiKkn.replace(/"/g, '""')}"`,
      p.namaDpl,
      `"${p.kontakDarurat.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SIM_KKN_Data_Peserta_${session.role}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // EXPORT TO PDF (Print Simulation)
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Data Peserta KKN</h1>
          <p className="text-slate-500 text-sm">
            {session.role === 'admin' 
              ? 'Kelola keseluruhan direktori mahasiswa KKN Kolaborasi Kalimantan Timur.' 
              : `Direktori peserta yang berafiliasi dengan ${session.role === 'dpl' ? 'Kelompok Bimbingan DPL' : 'Kelompok Anda'}.`}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Download size={14} />
            Ekspor ke Excel
          </button>
          
          <button 
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Printer size={14} />
            Ekspor ke PDF
          </button>

          {isWritable && (
            <button 
              onClick={() => openModal()}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#1E3A8A] hover:bg-blue-850 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Plus size={14} />
              Tambah Peserta
            </button>
          )}
        </div>
      </div>

      {/* Info Warning for non-admins */}
      {!isWritable && (
        <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl flex items-start gap-2.5">
          <Info className="text-blue-700 shrink-0 mt-0.5" size={16} />
          <p className="text-xs text-slate-600">
            <strong>Hak Akses Terbatas ({session.role.toUpperCase()}):</strong> Anda dapat menyaring dan melihat data peserta, namun hak untuk menambah, mengedit, atau menghapus data peserta hanya dimiliki oleh <strong>Admin LP2M</strong>.
          </p>
        </div>
      )}

      {/* Filter and Search Box */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Main Search Input */}
          <div className="relative md:col-span-4">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Cari NIM, nama, prodi, lokasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs focus:ring-1 focus:ring-blue-550 focus:bg-white outline-none"
            />
          </div>

          {/* Group Filter */}
          <div className="md:col-span-2">
            <select 
              value={filterKelompok}
              onChange={(e) => setFilterKelompok(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            >
              <option value="">Semua Kelompok</option>
              {KELOMPOK_LIST.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>

          {/* Prodi Filter */}
          <div className="md:col-span-2">
            <select 
              value={filterProdi}
              onChange={(e) => setFilterProdi(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            >
              <option value="">Semua Prodi</option>
              {prodiOptions.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Location Filter */}
          <div className="md:col-span-2">
            <select 
              value={filterLokasi}
              onChange={(e) => setFilterLokasi(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            >
              <option value="">Semua Lokasi</option>
              {LOKASI_LIST.map(l => {
                const short = l.split(',')[0];
                return <option key={l} value={short}>{short}</option>;
              })}
            </select>
          </div>

          {/* DPL Filter */}
          <div className="md:col-span-2">
            <select 
              value={filterDpl}
              onChange={(e) => setFilterDpl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-550 outline-none"
            >
              <option value="">Semua DPL</option>
              {DPL_LIST.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {/* Clear active filter labels */}
        {(searchQuery || filterKelompok || filterProdi || filterLokasi || filterDpl) && (
          <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-50 gap-2">
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold mr-1 flex items-center gap-1">
                <Filter size={10} /> Filter Aktif:
              </span>
              {searchQuery && (
                <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                  Kata Kunci: "{searchQuery}"
                  <X size={10} className="cursor-pointer" onClick={() => setSearchQuery('')} />
                </span>
              )}
              {filterKelompok && (
                <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-100">
                  {filterKelompok}
                  <X size={10} className="cursor-pointer" onClick={() => setFilterKelompok('')} />
                </span>
              )}
              {filterProdi && (
                <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-100">
                  {filterProdi}
                  <X size={10} className="cursor-pointer" onClick={() => setFilterProdi('')} />
                </span>
              )}
              {filterLokasi && (
                <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-100">
                  Lokasi: {filterLokasi}
                  <X size={10} className="cursor-pointer" onClick={() => setFilterLokasi('')} />
                </span>
              )}
              {filterDpl && (
                <span className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-100">
                  DPL: {filterDpl}
                  <X size={10} className="cursor-pointer" onClick={() => setFilterDpl('')} />
                </span>
              )}
            </div>
            <button 
              onClick={handleResetFilters}
              className="text-[10px] font-semibold text-red-500 hover:text-red-700 cursor-pointer"
            >
              Atur Ulang Filter
            </button>
          </div>
        )}
      </div>

      {/* Participants Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">
            Menampilkan {filteredPeserta.length} dari {pesertaList.length} peserta terdaftar
          </span>
        </div>

        {filteredPeserta.length === 0 ? (
          <div className="text-center py-12">
            <UserCheck className="mx-auto text-slate-300 mb-2" size={36} />
            <p className="text-slate-500 text-sm font-medium">Data Peserta Tidak Ditemukan</p>
            <p className="text-slate-400 text-xs">Coba sesuaikan pencarian atau atur ulang saringan filter Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/60 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
                  <th className="p-4">Mahasiswa</th>
                  <th className="p-4">Program Studi</th>
                  <th className="p-4">Kelompok & DPL</th>
                  <th className="p-4">Lokasi KKN</th>
                  <th className="p-4">Kontak</th>
                  {isWritable && <th className="p-4 text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPeserta.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/30 transition-colors">
                    {/* Identity Column */}
                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {p.nama.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{p.nama}</p>
                          <p className="text-slate-400 font-mono text-[10px] mt-0.5">{p.nim}</p>
                        </div>
                      </div>
                    </td>

                    {/* Faculty/Prodi Column */}
                    <td className="p-4">
                      <p className="font-medium text-slate-700">{p.prodi}</p>
                      <p className="text-slate-400 text-[10px]">{p.fakultas}</p>
                    </td>

                    {/* Group & DPL Column */}
                    <td className="p-4">
                      <span className="inline-block bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-md font-semibold mb-1">
                        {p.kelompok}
                      </span>
                      <p className="text-slate-500 text-[11px]">DPL: {p.namaDpl}</p>
                    </td>

                    {/* Location Column */}
                    <td className="p-4">
                      <p className="text-slate-600 line-clamp-2 max-w-[200px] leading-relaxed" title={p.lokasiKkn}>
                        {p.lokasiKkn}
                      </p>
                    </td>

                    {/* Contact Column */}
                    <td className="p-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                        <Phone size={12} className="text-slate-400" />
                        {p.noHp}
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 text-[11px] truncate max-w-[150px]">
                        <Mail size={12} className="text-slate-400" />
                        {p.email}
                      </div>
                      <div className="text-[10px] text-red-500 font-semibold truncate max-w-[150px]" title={p.kontakDarurat}>
                        Darurat: {p.kontakDarurat}
                      </div>
                    </td>

                    {/* Actions Column */}
                    {isWritable && (
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button 
                            onClick={() => openModal(p)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit data mahasiswa"
                          >
                            <Edit size={14} />
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm(`Apakah Anda yakin ingin menghapus peserta ${p.nama}?`)) {
                                onDeletePeserta(p.id);
                              }
                            }}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus data mahasiswa"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal (Standard React State Overlay) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">
                  {editingPeserta ? 'Edit Data Peserta KKN' : 'Tambah Peserta KKN Baru'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                      <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">NIM *</label>
                    <input 
                      type="text" 
                      name="nim"
                      required
                      placeholder="2109106001"
                      value={formData.nim}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Nama Mahasiswa *</label>
                    <input 
                      type="text" 
                      name="nama"
                      required
                      placeholder="Nama Lengkap"
                      value={formData.nama}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Program Studi *</label>
                    <input 
                      type="text" 
                      name="prodi"
                      required
                      placeholder="Informatika"
                      value={formData.prodi}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Fakultas *</label>
                    <input 
                      type="text" 
                      name="fakultas"
                      required
                      placeholder="Teknik"
                      value={formData.fakultas}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Nomor HP</label>
                    <input 
                      type="text" 
                      name="noHp"
                      placeholder="081234567890"
                      value={formData.noHp}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">E-mail</label>
                    <input 
                      type="email" 
                      name="email"
                      placeholder="name@unmul.ac.id"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Kelompok KKN</label>
                    <select 
                      name="kelompok"
                      value={formData.kelompok}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      {KELOMPOK_LIST.map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Nama DPL Pendamping</label>
                    <select 
                      name="namaDpl"
                      value={formData.namaDpl}
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      {DPL_LIST.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Lokasi KKN Desa/Kelurahan</label>
                  <select 
                    name="lokasiKkn"
                    value={formData.lokasiKkn}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    {LOKASI_LIST.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Kontak Darurat (Nama & Hubungan - HP)</label>
                  <input 
                    type="text" 
                    name="kontakDarurat"
                    placeholder="Ibu Ratna (081234567112)"
                    value={formData.kontakDarurat}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 text-xs bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Simpan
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
