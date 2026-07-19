/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Peserta, Presensi, ProgramKerja, LaporanHarian, Dokumentasi, KknNotification } from '../types';

export const LOKASI_LIST = [
  'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
  'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
  'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
  'Desa Labangka Barat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
  'Desa Labangka, Kecamatan Babulu, Kabupaten Penajam Paser Utara'
];

export const DPL_LIST = [
  'Dr. H. Rais Abdullah, MA., Ph.D'
];

export const KELOMPOK_LIST = [
  'Kelompok 01',
  'Kelompok 02',
  'Kelompok 03',
  'Kelompok 04',
  'Kelompok 05'
];

export const BIDANG_LIST = [
  'Pendidikan dan literasi',
  'Ekonomi/UMKM',
  'Kesehatan masyarakat',
  'Lingkungan dan kebersihan',
  'Administrasi desa/kelurahan',
  'Literasi digital',
  'Keagamaan dan sosial',
  'Pemberdayaan pemuda',
  'Pemberdayaan perempuan',
  'Profil desa/kelurahan'
];

export const INITIAL_PESERTA: Peserta[] = [
  {
    id: 'p-1',
    nim: '2109106001',
    nama: 'Muhammad Yusuf',
    prodi: 'Informatika',
    fakultas: 'Fakultas Teknik',
    noHp: '081234567801',
    email: 'muhammad.yusuf@unmul.ac.id',
    kelompok: 'Kelompok 01',
    lokasiKkn: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567890 (Ibu)',
    jabatan: 'Ketua Kelompok'
  },
  {
    id: 'p-2',
    nim: '2109106002',
    nama: 'Sri Wahyuni',
    prodi: 'Kesehatan Masyarakat',
    fakultas: 'Fakultas Kesehatan Masyarakat',
    noHp: '081234567802',
    email: 'sri.wahyuni@unmul.ac.id',
    kelompok: 'Kelompok 01',
    lokasiKkn: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567891 (Ayah)',
    jabatan: 'Anggota Mahasiswa'
  },
  {
    id: 'p-3',
    nim: '2109106003',
    nama: 'Andi Pratama',
    prodi: 'Agroteknologi',
    fakultas: 'Fakultas Pertanian',
    noHp: '081234567803',
    email: 'andi.pratama@unmul.ac.id',
    kelompok: 'Kelompok 02',
    lokasiKkn: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567892 (Kakak)',
    jabatan: 'Ketua Kelompok'
  },
  {
    id: 'p-4',
    nim: '2109106004',
    nama: 'Rina Lestari',
    prodi: 'Farmasi',
    fakultas: 'Fakultas Farmasi',
    noHp: '081234567804',
    email: 'rina.lestari@unmul.ac.id',
    kelompok: 'Kelompok 02',
    lokasiKkn: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567893 (Ibu)',
    jabatan: 'Anggota Mahasiswa'
  },
  {
    id: 'p-5',
    nim: '2109106005',
    nama: 'Bagus Setiawan',
    prodi: 'Sosiologi',
    fakultas: 'FISIP',
    noHp: '081234567805',
    email: 'bagus.setiawan@unmul.ac.id',
    kelompok: 'Kelompok 03',
    lokasiKkn: 'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567894 (Ayah)',
    jabatan: 'Ketua Kelompok'
  },
  {
    id: 'p-6',
    nim: '2109106006',
    nama: 'Dewi Lestari',
    prodi: 'Ekonomi Pembangunan',
    fakultas: 'Fakultas Ekonomi dan Bisnis',
    noHp: '081234567806',
    email: 'dewi.lestari@unmul.ac.id',
    kelompok: 'Kelompok 03',
    lokasiKkn: 'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567895 (Ibu)',
    jabatan: 'Anggota Mahasiswa'
  },
  {
    id: 'p-7',
    nim: '2109106007',
    nama: 'Fajar Nugraha',
    prodi: 'Hukum',
    fakultas: 'Fakultas Hukum',
    noHp: '081234567807',
    email: 'fajar.nugraha@unmul.ac.id',
    kelompok: 'Kelompok 04',
    lokasiKkn: 'Desa Labangka Barat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567896 (Ayah)',
    jabatan: 'Ketua Kelompok'
  },
  {
    id: 'p-8',
    nim: '2109106008',
    nama: 'Siti Aminah',
    prodi: 'Pendidikan Bahasa Inggris',
    fakultas: 'FKIP',
    noHp: '081234567808',
    email: 'siti.aminah@unmul.ac.id',
    kelompok: 'Kelompok 04',
    lokasiKkn: 'Desa Labangka Barat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567897 (Ibu)',
    jabatan: 'Anggota Mahasiswa'
  },
  {
    id: 'p-9',
    nim: '2109106009',
    nama: 'Hendra Wijaya',
    prodi: 'Teknik Sipil',
    fakultas: 'Fakultas Teknik',
    noHp: '081234567809',
    email: 'hendra.wijaya@unmul.ac.id',
    kelompok: 'Kelompok 05',
    lokasiKkn: 'Desa Labangka, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567898 (Ayah)',
    jabatan: 'Ketua Kelompok'
  },
  {
    id: 'p-10',
    nim: '2109106010',
    nama: 'Mega Utami',
    prodi: 'Kehutanan',
    fakultas: 'Fakultas Kehutanan',
    noHp: '081234567810',
    email: 'mega.utami@unmul.ac.id',
    kelompok: 'Kelompok 05',
    lokasiKkn: 'Desa Labangka, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: '081234567899 (Ibu)',
    jabatan: 'Anggota Mahasiswa'
  }
];

export const INITIAL_PRESENSI: Presensi[] = [];

export const INITIAL_PROGRAM_KERJA: ProgramKerja[] = [];

export const INITIAL_LAPORAN_HARIAN: LaporanHarian[] = [];

export const INITIAL_DOKUMENTASI: Dokumentasi[] = [];

export const INITIAL_NOTIFICATIONS: KknNotification[] = [];
