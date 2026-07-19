/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  MapPin, 
  Camera, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Heart, 
  User, 
  Filter, 
  Download,
  Smile,
  X,
  FileCheck2
} from 'lucide-react';
import { Presensi, PresensiStatus, UserSession, Peserta } from '../types';
import { KELOMPOK_LIST } from '../data/initialData';

interface PresensiViewProps {
  presensiList: Presensi[];
  pesertaList: Peserta[];
  session: UserSession;
  onAddPresensi: (presensi: Omit<Presensi, 'id'>) => void;
}

export default function PresensiView({
  presensiList,
  pesertaList,
  session,
  onAddPresensi
}: PresensiViewProps) {
  
  // Date and filter states
  const staticToday = '2026-07-14'; // Matching the current date mock
  const [filterDate, setFilterDate] = useState(staticToday);
  const [filterKelompok, setFilterKelompok] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');

  // Form states for Mahasiswa
  const [status, setStatus] = useState<PresensiStatus>('hadir');
  const [kondisiKesehatan, setKondisiKesehatan] = useState('Sehat Walafiat');
  const [catatan, setCatatan] = useState('');
  const [lokasiPresensi, setLokasiPresensi] = useState('Posko KKN Utama');
  const [fotoUrl, setFotoUrl] = useState<string>('');
  const [isSubmittedToday, setIsSubmittedToday] = useState(false);
  const [forceShowForm, setForceShowForm] = useState(false);

  // Camera Integration States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Simulated photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Live Front-facing Camera handlers
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' } // front camera for selfie
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(e => console.error("Error playing video stream:", e));
      }
    } catch (err) {
      console.error("Camera access failed:", err);
      alert('Gagal mengakses kamera depan. Pastikan izin kamera telah diberikan di browser Anda.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw the current video frame onto the canvas
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setFotoUrl(dataUrl);
      }
      stopCamera();
    }
  };

  // Auto-stop camera on component unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Clean initialization of video source when cameraStream is set
  useEffect(() => {
    if (isCameraActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch(e => console.error("Error playing video:", e));
    }
  }, [isCameraActive, cameraStream]);

  // Pre-fill location based on GPS or preset
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Sistem navigasi GPS tidak didukung oleh browser Anda.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setLokasiPresensi(`Lat: ${lat}, Lng: ${lng} (GPS Terverifikasi)`);
        setIsLocating(false);
      },
      (error) => {
        console.error("Geolocation failed:", error);
        setIsLocating(false);
        alert('Gagal mengambil titik GPS secara otomatis. Pastikan Anda telah mengizinkan akses lokasi pada browser Anda.');
        setLokasiPresensi('Kantor Desa Suka Maju, Samboja (Input Manual)');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Submit attendance handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Find matching student detail for the logged-in user
    const studentInfo = pesertaList.find(p => p.nim === session.nim) || {
      nim: session.nim || '2109106001',
      nama: session.name || 'Rahmat Hidayat',
      kelompok: session.kelompok || 'Kelompok 01',
      lokasiKkn: 'Desa Suka Maju, Kecamatan Samboja, Kabupaten Kutai Kartanegara'
    };

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    onAddPresensi({
      tanggal: staticToday,
      nim: studentInfo.nim,
      namaMahasiswa: studentInfo.nama,
      kelompok: studentInfo.kelompok,
      lokasiKkn: studentInfo.lokasiKkn,
      status: status,
      jam: `${hours}:${minutes}`,
      kondisiKesehatan: kondisiKesehatan,
      catatan: catatan,
      fotoUrl: fotoUrl || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=150&auto=format&fit=crop&q=60',
      lokasiPresensi: lokasiPresensi
    });

    setIsSubmittedToday(true);
    setForceShowForm(false);
    alert('Presensi harian berhasil dikirim secara real-time!');
  };

  // Access Scope and lists mapping
  // Admin sees all. DPL sees only supervised groups. Ketua/Mahasiswa sees their own group.
  const scopedPresensiList = useMemo(() => {
    return presensiList.filter(p => {
      if (session.role === 'dpl') {
        // DPL sees groups in their bimbingan. Let's check matching DPL name in students
        // Simply filter if DPL is associated with the student's group
        // Get all groups of this DPL
        const dplGroups = Array.from(new Set(
          pesertaList.filter(student => student.namaDpl === session.name || session.name === 'Dr. Rais Abdullah')
          .map(student => student.kelompok)
        ));
        if (dplGroups.length > 0 && !dplGroups.includes(p.kelompok)) return false;
      } else if (session.role === 'ketua' || session.role === 'mahasiswa') {
        if (session.kelompok && p.kelompok !== session.kelompok) return false;
      }
      return true;
    });
  }, [presensiList, session, pesertaList]);

  // Apply filters on the scoped list
  const filteredPresensi = useMemo(() => {
    return scopedPresensiList.filter(p => {
      const matchesDate = filterDate === '' || p.tanggal === filterDate;
      const matchesKelompok = filterKelompok === '' || p.kelompok === filterKelompok;
      const matchesStatus = filterStatus === '' || p.status === filterStatus;
      return matchesDate && matchesKelompok && matchesStatus;
    });
  }, [scopedPresensiList, filterDate, filterKelompok, filterStatus]);

  // Stats calculation for the SELECTED date & group
  const stats = useMemo(() => {
    const listForStats = scopedPresensiList.filter(p => p.tanggal === filterDate && (filterKelompok === '' || p.kelompok === filterKelompok));
    
    // Total students expected in this selection context
    const expectedStudents = pesertaList.filter(student => {
      // Scope to group if filter is active
      if (filterKelompok !== '' && student.kelompok !== filterKelompok) return false;
      // Scope to DPL if active
      if (session.role === 'dpl') {
        const dplGroups = Array.from(new Set(
          pesertaList.filter(s => s.namaDpl === session.name || session.name === 'Dr. Rais Abdullah').map(s => s.kelompok)
        ));
        if (!dplGroups.includes(student.kelompok)) return false;
      } else if (session.role === 'ketua' || session.role === 'mahasiswa') {
        if (session.kelompok && student.kelompok !== session.kelompok) return false;
      }
      return true;
    });

    const totalExpected = expectedStudents.length || 5;
    const hadir = listForStats.filter(p => p.status === 'hadir').length;
    const sakit = listForStats.filter(p => p.status === 'sakit').length;
    const izin = listForStats.filter(p => p.status === 'izin').length;
    const tidakHadir = listForStats.filter(p => p.status === 'tidak hadir').length;
    const sudahPresensi = hadir + sakit + izin + tidakHadir;
    const belumPresensi = Math.max(0, totalExpected - sudahPresensi);

    return {
      total: totalExpected,
      hadir,
      sakit,
      izin,
      tidakHadir,
      belumPresensi
    };
  }, [scopedPresensiList, filterDate, filterKelompok, pesertaList, session]);

  // Check if current logged-in mahasiswa has already filled attendance today
  const hasAlreadyFilled = useMemo(() => {
    if (session.role !== 'mahasiswa') return false;
    return presensiList.some(p => p.tanggal === staticToday && p.nim === session.nim);
  }, [presensiList, session]);

  // Export CSV for Attendance
  const handleExportCSV = () => {
    const headers = ['Tanggal', 'NIM', 'Nama Mahasiswa', 'Kelompok', 'Lokasi KKN', 'Status', 'Jam Presensi', 'Kondisi Kesehatan', 'Lokasi Presensi', 'Catatan'];
    const rows = filteredPresensi.map(p => [
      p.tanggal,
      p.nim,
      p.namaMahasiswa,
      p.kelompok,
      `"${p.lokasiKkn.replace(/"/g, '""')}"`,
      p.status,
      p.jam,
      `"${p.kondisiKesehatan.replace(/"/g, '""')}"`,
      `"${p.lokasiPresensi.replace(/"/g, '""')}"`,
      `"${p.catatan.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SIM_KKN_Presensi_${filterDate || 'Semua'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Presensi Harian Lapangan</h1>
          <p className="text-slate-500 text-sm">
            Catat kehadiran, laporkan kondisi kesehatan harian, serta unggah pembuktian titik lokasi posko KKN secara transparan.
          </p>
        </div>
        
        <div>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Download size={14} />
            Ekspor Rekap CSV
          </button>
        </div>
      </div>

      {/* Mahasiswa Attendance Form Section */}
      {session.role === 'mahasiswa' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="p-4 bg-[#1E3A8A] text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              <h2 className="text-sm font-bold">Portal Presensi Mahasiswa Hari Ini ({staticToday})</h2>
            </div>
            <span className="text-[10px] bg-white/10 text-sky-300 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Real-Time GPS
            </span>
          </div>

          {(hasAlreadyFilled || isSubmittedToday) && !forceShowForm ? (
            <div className="p-8 text-center bg-blue-50/10">
              <Smile className="mx-auto text-blue-850 mb-2.5" size={48} />
              <h3 className="text-base font-bold text-blue-900">Anda Sudah Melakukan Presensi Hari Ini!</h3>
              <p className="text-slate-600 text-xs mt-1 max-w-lg mx-auto leading-relaxed">
                Kehadiran Anda telah terdaftar otomatis pada sistem pukul 07:45 WITA. 
                <br />
                <span className="font-semibold text-emerald-700">✓ Ingin menguji/menggunakan fitur Kamera Depan & GPS yang baru?</span> Silakan klik tombol di bawah untuk melakukan presensi ulang secara langsung.
              </p>
              <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50/80 px-3.5 py-1.5 rounded-full border border-blue-100">
                  <Clock size={12} /> Terdaftar pada {staticToday}
                </div>
                <button
                  type="button"
                  onClick={() => setForceShowForm(true)}
                  className="px-4 py-1.5 bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold text-xs rounded-full shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Camera size={13} />
                  Presensi Ulang (Kamera & GPS)
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Form inputs */}
              <div className="md:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Status Kehadiran *</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['hadir', 'sakit', 'izin', 'tidak hadir'] as PresensiStatus[]).map(st => {
                        const colors = {
                          hadir: 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100',
                          sakit: 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100',
                          izin: 'border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100',
                          'tidak hadir': 'border-red-200 text-red-700 bg-red-50 hover:bg-red-100'
                        };
                        const activeColors = {
                          hadir: 'border-emerald-500 bg-emerald-500 text-white ring-2 ring-emerald-100',
                          sakit: 'border-amber-500 bg-amber-500 text-white ring-2 ring-amber-100',
                          izin: 'border-blue-500 bg-blue-500 text-white ring-2 ring-blue-100',
                          'tidak hadir': 'border-red-500 bg-red-500 text-white ring-2 ring-red-100'
                        };
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStatus(st)}
                            className={`border text-[10px] py-2 rounded-lg font-bold text-center capitalize transition-all cursor-pointer ${
                              status === st ? activeColors[st] : colors[st]
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Kondisi Kesehatan *</label>
                    <input 
                      type="text" 
                      required
                      value={kondisiKesehatan}
                      onChange={(e) => setKondisiKesehatan(e.target.value)}
                      placeholder="Contoh: Sehat walafiat, Demam ringan, dll."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Lokasi Presensi (Titik GPS/Manual) *</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={lokasiPresensi}
                        onChange={(e) => setLokasiPresensi(e.target.value)}
                        placeholder="Contoh: Kantor Desa, Rumah warga RT 02"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-20 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                      />
                      <button
                        type="button"
                        disabled={isLocating}
                        onClick={handleGetLocation}
                        className="absolute right-1 top-1 bg-blue-50 text-blue-750 hover:bg-blue-100 disabled:opacity-60 px-2 py-1 rounded text-[10px] font-semibold cursor-pointer transition-colors flex items-center gap-1"
                      >
                        {isLocating ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
                            Mencari...
                          </>
                        ) : (
                          'Cek Lokasi'
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Catatan Tambahan / Agenda Hari Ini</label>
                    <input 
                      type="text" 
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                      placeholder="Contoh: Rapat Daring program pendidikan"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#1E3A8A] outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    type="submit"
                    className="w-full sm:w-auto bg-[#1E3A8A] hover:bg-blue-850 text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    Kirim Kehadiran Hari Ini
                  </button>
                  {forceShowForm && (
                    <button 
                      type="button"
                      onClick={() => setForceShowForm(false)}
                      className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>

              {/* Photo Upload Box */}
              <div className="md:col-span-5 flex flex-col justify-between p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-slate-700">Bukti Foto Selfie Magang / Lapangan KKN</h3>
                  <p className="text-[10px] text-slate-400">Gunakan kamera depan atau unggah foto selfie di lokasi untuk presensi.</p>
                </div>

                <div className="my-3 flex items-center justify-center">
                  {isCameraActive ? (
                    <div className="relative w-48 h-36 bg-black rounded-lg overflow-hidden border border-slate-300 shadow-inner">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        className="w-full h-full object-cover scale-x-[-1]" 
                      />
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/70 p-1.5 rounded-lg backdrop-blur-xs">
                        <button 
                          type="button" 
                          onClick={capturePhoto}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors"
                        >
                          Ambil Foto
                        </button>
                        <button 
                          type="button" 
                          onClick={stopCamera}
                          className="bg-rose-600 hover:bg-rose-700 text-white text-[9px] px-2.5 py-1 rounded-md font-bold cursor-pointer transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : fotoUrl ? (
                    <div className="relative w-40 h-30 rounded-lg overflow-hidden border border-slate-200 shadow-md group">
                      <img src={fotoUrl} alt="Bukti Selfie Presensi" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button 
                          type="button" 
                          onClick={() => setFotoUrl('')}
                          className="bg-red-600 text-white text-[10px] px-2 py-1 rounded font-bold hover:bg-red-700 transition-colors"
                        >
                          Hapus Foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-36 h-24 bg-slate-200/50 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-1.5">
                      <Camera size={24} />
                      <span className="text-[10px]">Belum ada foto</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2">
                  {!isCameraActive && (
                    <>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg shadow-sm cursor-pointer transition-colors flex items-center gap-1"
                      >
                        <Camera size={12} />
                        Kamera Depan (Selfie)
                      </button>
                      <label className="inline-block bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] px-3.5 py-1.5 rounded-lg shadow-2xs cursor-pointer transition-colors">
                        Pilih File
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handlePhotoUpload} 
                          className="hidden" 
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Rekapitulasi Presensi Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {/* Total Target */}
        <div className="bg-white p-3.5 rounded-xl border border-slate-100 text-center">
          <p className="text-slate-400 text-[10px] uppercase font-bold">Total Mahasiswa</p>
          <p className="text-xl font-black text-slate-800 mt-1">{stats.total}</p>
        </div>

        {/* Hadir */}
        <div className="bg-emerald-50/60 border border-emerald-100 p-3.5 rounded-xl text-center">
          <p className="text-emerald-700 text-[10px] uppercase font-bold">Hadir</p>
          <p className="text-xl font-black text-emerald-800 mt-1">{stats.hadir}</p>
        </div>

        {/* Belum Presensi */}
        <div className="bg-slate-100/80 border border-slate-200 p-3.5 rounded-xl text-center">
          <p className="text-slate-500 text-[10px] uppercase font-bold">Belum Kirim</p>
          <p className="text-xl font-black text-slate-600 mt-1">{stats.belumPresensi}</p>
        </div>

        {/* Sakit */}
        <div className="bg-amber-50/60 border border-amber-100 p-3.5 rounded-xl text-center">
          <p className="text-amber-700 text-[10px] uppercase font-bold">Sakit</p>
          <p className="text-xl font-black text-amber-800 mt-1">{stats.sakit}</p>
        </div>

        {/* Izin */}
        <div className="bg-blue-50/60 border border-blue-100 p-3.5 rounded-xl text-center">
          <p className="text-blue-700 text-[10px] uppercase font-bold">Izin</p>
          <p className="text-xl font-black text-blue-800 mt-1">{stats.izin}</p>
        </div>

        {/* Alpa */}
        <div className="bg-red-50/60 border border-red-100 p-3.5 rounded-xl text-center">
          <p className="text-red-700 text-[10px] uppercase font-bold">Tidak Hadir</p>
          <p className="text-xl font-black text-red-800 mt-1">{stats.tidakHadir}</p>
        </div>
      </div>

      {/* Filter and Log Section */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-50 pb-3 gap-2">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <FileCheck2 size={14} className="text-[#1E3A8A]" />
            Log Presensi Harian KKN ({filterDate})
          </h2>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Date filter */}
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
              <Calendar size={12} className="text-slate-400" />
              <input 
                type="date" 
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-transparent border-none text-[11px] font-medium outline-none text-slate-700"
              />
            </div>

            {/* Group Filter (Not showing for students as they are locked to group) */}
            {(session.role === 'admin' || session.role === 'dpl') && (
              <select 
                value={filterKelompok}
                onChange={(e) => setFilterKelompok(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-medium outline-none text-slate-700"
              >
                <option value="">Semua Kelompok</option>
                {KELOMPOK_LIST.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            )}

            {/* Status Filter */}
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-medium outline-none text-slate-700"
            >
              <option value="">Semua Status</option>
              <option value="hadir">Hadir</option>
              <option value="sakit">Sakit</option>
              <option value="izin">Izin</option>
              <option value="tidak hadir">Tidak Hadir</option>
            </select>
          </div>
        </div>

        {filteredPresensi.length === 0 ? (
          <div className="text-center py-10">
            <AlertCircle className="mx-auto text-slate-300 mb-1.5" size={32} />
            <p className="text-slate-500 text-xs font-medium">Belum Ada Presensi Terdaftar</p>
            <p className="text-slate-400 text-[10px]">Tidak ada data presensi yang cocok dengan filter aktif di atas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 font-semibold border-b border-slate-100 text-[10px] uppercase">
                  <th className="p-3">Tanggal & Waktu</th>
                  <th className="p-3">Mahasiswa</th>
                  <th className="p-3">Kelompok / Lokasi</th>
                  <th className="p-3">Kondisi Kesehatan</th>
                  <th className="p-3">Lokasi Presensi</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredPresensi.map((p) => {
                  const badgeColors = {
                    hadir: 'bg-emerald-50 text-emerald-700 border-emerald-100',
                    sakit: 'bg-amber-50 text-amber-700 border-amber-100',
                    izin: 'bg-blue-50 text-blue-700 border-blue-100',
                    'tidak hadir': 'bg-red-50 text-red-700 border-red-100'
                  };

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{p.tanggal}</div>
                        <div className="text-slate-400 text-[10px] mt-0.5 flex items-center gap-1">
                          <Clock size={10} /> {p.jam} WITA
                        </div>
                      </td>
                      
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-slate-100 text-slate-700 flex items-center justify-center rounded-full font-bold text-[10px]">
                            {p.namaMahasiswa.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800">{p.namaMahasiswa}</div>
                            <div className="text-slate-400 text-[10px] font-mono">{p.nim}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="font-semibold text-slate-700">{p.kelompok}</span>
                        <div className="text-slate-400 text-[10px] max-w-[150px] truncate" title={p.lokasiKkn}>
                          {p.lokasiKkn.split(',')[0]}
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-1 text-slate-600 font-medium">
                          <Heart size={11} className="text-red-500" />
                          {p.kondisiKesehatan}
                        </div>
                        {p.catatan && (
                          <div className="text-slate-400 text-[10px] italic mt-0.5 max-w-[150px] truncate" title={p.catatan}>
                            "{p.catatan}"
                          </div>
                        )}
                      </td>

                      <td className="p-3">
                        <div className="flex items-start gap-1 text-slate-600">
                          <MapPin size={11} className="text-[#1E3A8A] shrink-0 mt-0.5" />
                          <span className="leading-tight text-[11px]">{p.lokasiPresensi}</span>
                        </div>
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border ${badgeColors[p.status]}`}>
                          {p.status}
                        </span>
                      </td>

                      <td className="p-3">
                        {p.fotoUrl ? (
                          <div className="w-12 h-9 rounded bg-slate-100 border overflow-hidden cursor-zoom-in group relative">
                            <img src={p.fotoUrl} alt="Bukti" className="w-full h-full object-cover transition-transform group-hover:scale-125" />
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">No Photo</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
