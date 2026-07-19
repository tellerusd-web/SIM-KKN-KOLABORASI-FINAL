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

export const INITIAL_PESERTA: Peserta[] = [];

export const INITIAL_PRESENSI: Presensi[] = [];

export const INITIAL_PROGRAM_KERJA: ProgramKerja[] = [];

export const INITIAL_LAPORAN_HARIAN: LaporanHarian[] = [];

export const INITIAL_DOKUMENTASI: Dokumentasi[] = [];

export const INITIAL_NOTIFICATIONS: KknNotification[] = [];
