/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'dpl' | 'ketua' | 'mahasiswa';

export interface UserSession {
  role: UserRole;
  name: string;
  email: string;
  nim?: string; // For Mahasiswa
  kelompok?: string; // For Ketua and Mahasiswa (e.g., 'Kelompok 01')
  dplName?: string; // For Ketua, Mahasiswa, or assigned DPL
}

export interface Peserta {
  id: string;
  nim: string;
  nama: string;
  prodi: string;
  fakultas: string;
  noHp: string;
  email: string;
  kelompok: string;
  lokasiKkn: string;
  namaDpl: string;
  kontakDarurat: string;
  jabatan?: string;
}

export type PresensiStatus = 'hadir' | 'sakit' | 'izin' | 'tidak hadir';

export interface Presensi {
  id: string;
  tanggal: string; // YYYY-MM-DD
  nim: string;
  namaMahasiswa: string;
  kelompok: string;
  lokasiKkn: string;
  status: PresensiStatus;
  jam: string; // HH:MM
  kondisiKesehatan: string;
  catatan: string;
  fotoUrl?: string; // Data URL or placeholder
  lokasiPresensi: string; // Titik lokasi manual / deskripsi
}

export type ProgjaBidang =
  | 'Pendidikan dan literasi'
  | 'Ekonomi/UMKM'
  | 'Kesehatan masyarakat'
  | 'Lingkungan dan kebersihan'
  | 'Administrasi desa/kelurahan'
  | 'Literasi digital'
  | 'Keagamaan dan sosial'
  | 'Pemberdayaan pemuda'
  | 'Pemberdayaan perempuan'
  | 'Profil desa/kelurahan';

export type ProgjaStatus = 'berencana' | 'berjalan' | 'selesai' | 'tertunda';

export interface ProgramKerja {
  id: string;
  kelompok: string;
  namaProgram: string;
  bidang: ProgjaBidang;
  tujuan: string;
  sasaran: string;
  lokasi: string;
  tanggalRencana: string;
  penanggungJawab: string;
  mitra: string;
  status: ProgjaStatus;
  catatanDpl: string;
}

export type ValidasiStatus = 'belum ditinjau' | 'sudah ditinjau' | 'perlu direvisi' | 'disetujui';

export interface LaporanHarian {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kelompok: string;
  namaKegiatan: string;
  lokasiKegiatan: string;
  waktuKegiatan: string; // e.g. '08:00 - 12:00'
  sasaranKegiatan: string;
  jumlahPeserta: number;
  hasilKegiatan: string;
  kendala: string;
  solusi: string;
  dokumenPendukung?: string; // File name or URL
  statusValidasi: ValidasiStatus;
  catatanDpl: string;
}

export type DokumentasiKategori = 'foto' | 'video' | 'dokumen';

export interface Dokumentasi {
  id: string;
  namaKegiatan: string;
  tanggalKegiatan: string;
  kelompok: string;
  lokasi: string;
  kategori: DokumentasiKategori;
  fileUrl: string; // dataUrl or illustrative icon representation
  fileName: string;
  keterangan: string;
  namaPengunggah: string;
  catatanDpl?: string;
}

export interface KknNotification {
  id: string;
  title: string;
  message: string;
  date: string; // YYYY-MM-DD
  kelompok?: string; // Targeting specific group or all
  read: boolean;
}
