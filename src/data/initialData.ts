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
  'Pemberdayaan pemudo',
  'Pemberdayaan perempuan',
  'Profil desa/kelurahan'
];

export const INITIAL_PESERTA: Peserta[] = [
  {
    id: 'p-1',
    nim: '2109106001',
    nama: 'Rahmat Hidayat',
    prodi: 'Informatika',
    fakultas: 'Teknik',
    noHp: '081234567801',
    email: 'rahmat.hidayat@unmul.ac.id',
    kelompok: 'Kelompok 01',
    lokasiKkn: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Bapak Hidayat (081234567800)'
  },
  {
    id: 'p-2',
    nim: '2109106012',
    nama: 'Aisyah Putri',
    prodi: 'Sistem Informasi',
    fakultas: 'Teknik',
    noHp: '081234567802',
    email: 'aisyah.putri@unmul.ac.id',
    kelompok: 'Kelompok 01',
    lokasiKkn: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Ibu Putri (081234567899)'
  },
  {
    id: 'p-3',
    nim: '2101016023',
    nama: 'Budi Santoso',
    prodi: 'Manajemen',
    fakultas: 'Ekonomi dan Bisnis',
    noHp: '081234567803',
    email: 'budi.santoso@unmul.ac.id',
    kelompok: 'Kelompok 02',
    lokasiKkn: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Bapak Santoso (081234567855)'
  },
  {
    id: 'p-4',
    nim: '2102036045',
    nama: 'Siti Aminah',
    prodi: 'Pendidikan Bahasa Inggris',
    fakultas: 'Keguruan dan Ilmu Pendidikan',
    noHp: '081234567804',
    email: 'siti.aminah@unmul.ac.id',
    kelompok: 'Kelompok 02',
    lokasiKkn: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Bapak Amin (081234567811)'
  },
  {
    id: 'p-5',
    nim: '2103026011',
    nama: 'Fajar Nugraha',
    prodi: 'Ilmu Komunikasi',
    fakultas: 'Ilmu Sosial dan Ilmu Politik',
    noHp: '081234567805',
    email: 'fajar.nugraha@unmul.ac.id',
    kelompok: 'Kelompok 03',
    lokasiKkn: 'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Ibu Nugraha (081234567822)'
  },
  {
    id: 'p-6',
    nim: '2104056088',
    nama: 'Dewi Lestari',
    prodi: 'Kesehatan Masyarakat',
    fakultas: 'Kesehatan Masyarakat',
    noHp: '081234567806',
    email: 'dewi.lestari@unmul.ac.id',
    kelompok: 'Kelompok 03',
    lokasiKkn: 'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Bapak Lestari (081234567833)'
  },
  {
    id: 'p-7',
    nim: '2105126044',
    nama: 'Giri Wijaya',
    prodi: 'Agroteknologi',
    fakultas: 'Pertanian',
    noHp: '081234567807',
    email: 'giri.wijaya@unmul.ac.id',
    kelompok: 'Kelompok 04',
    lokasiKkn: 'Desa Labangka Barat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Bapak Wijaya (081234567844)'
  },
  {
    id: 'p-8',
    nim: '2106026090',
    nama: 'Nabila Az-Zahra',
    prodi: 'Akuntansi',
    fakultas: 'Ekonomi dan Bisnis',
    noHp: '081234567808',
    email: 'nabila.azzahra@unmul.ac.id',
    kelompok: 'Kelompok 05',
    lokasiKkn: 'Desa Labangka, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    namaDpl: 'Dr. H. Rais Abdullah, MA., Ph.D',
    kontakDarurat: 'Bapak Az-Zahra (081234567855)'
  }
];

export const INITIAL_PRESENSI: Presensi[] = [
  {
    id: 'pr-1',
    tanggal: '2026-07-14',
    nim: '2109106001',
    namaMahasiswa: 'Rahmat Hidayat',
    kelompok: 'Kelompok 01',
    lokasiKkn: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    status: 'hadir',
    jam: '07:45',
    kondisiKesehatan: 'Sangat Baik',
    catatan: 'Siap melaksanakan survei ke sekolah dasar',
    lokasiPresensi: 'Posko KKN Desa Babulu Laut'
  },
  {
    id: 'pr-2',
    tanggal: '2026-07-14',
    nim: '2109106012',
    namaMahasiswa: 'Aisyah Putri',
    kelompok: 'Kelompok 01',
    lokasiKkn: 'Desa Babulu Laut, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    status: 'hadir',
    jam: '07:50',
    kondisiKesehatan: 'Baik',
    catatan: 'Mengajar di TPA sore hari',
    lokasiPresensi: 'Posko KKN Babulu Laut'
  },
  {
    id: 'pr-3',
    tanggal: '2026-07-14',
    nim: '2101016023',
    namaMahasiswa: 'Budi Santoso',
    kelompok: 'Kelompok 02',
    lokasiKkn: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    status: 'hadir',
    jam: '08:00',
    kondisiKesehatan: 'Baik',
    catatan: 'Membantu administrasi kantor desa',
    lokasiPresensi: 'Kantor Desa Babulu Darat'
  },
  {
    id: 'pr-4',
    tanggal: '2026-07-14',
    nim: '2102036045',
    namaMahasiswa: 'Siti Aminah',
    kelompok: 'Kelompok 02',
    lokasiKkn: 'Desa Babulu Darat, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    status: 'sakit',
    jam: '08:15',
    kondisiKesehatan: 'Demam ringan',
    catatan: 'Izin istirahat di posko, surat sakit terlampir',
    lokasiPresensi: 'Posko KKN Babulu Darat'
  },
  {
    id: 'pr-5',
    tanggal: '2026-07-14',
    nim: '2103026011',
    namaMahasiswa: 'Fajar Nugraha',
    kelompok: 'Kelompok 03',
    lokasiKkn: 'Desa Rintik, Kecamatan Babulu, Kabupaten Penajam Paser Utara',
    status: 'izin',
    jam: '08:30',
    kondisiKesehatan: 'Baik',
    catatan: 'Izin mengambil berkas administrasi KKN di kampus Samarinda',
    lokasiPresensi: 'Desa Rintik'
  }
];

export const INITIAL_PROGRAM_KERJA: ProgramKerja[] = [
  {
    id: 'pk-1',
    kelompok: 'Kelompok 01',
    namaProgram: 'Peningkatan Minat Baca Siswa SD Melalui Pojok Literasi',
    bidang: 'Pendidikan dan literasi',
    tujuan: 'Meningkatkan literasi dan minat baca anak-anak usia dini di desa',
    sasaran: 'Siswa SD Negeri 012 Babulu',
    lokasi: 'Perpustakaan Desa Babulu Laut',
    tanggalRencana: '2026-07-20',
    penanggungJawab: 'Aisyah Putri',
    mitra: 'Kolektif Guru SD 012',
    status: 'berjalan',
    catatanDpl: 'Sangat bagus. Pastikan ketersediaan buku dikoordinasikan dengan perpustakaan daerah.'
  },
  {
    id: 'pk-2',
    kelompok: 'Kelompok 01',
    namaProgram: 'Digitalisasi Pemasaran UMKM Keripik Singkong Lokal',
    bidang: 'Ekonomi/UMKM',
    tujuan: 'Membantu pemilik UMKM menjangkau pasar yang lebih luas melalui e-commerce',
    sasaran: 'Pengrajin keripik singkong Ibu Aminah',
    lokasi: 'RT 04 Desa Babulu Laut',
    tanggalRencana: '2026-07-25',
    penanggungJawab: 'Rahmat Hidayat',
    mitra: 'Dinas Koperasi dan UMKM Kabupaten',
    status: 'berencana',
    catatanDpl: 'Latih warga secara sabar, buatkan panduan sederhana berupa selebaran.'
  },
  {
    id: 'pk-3',
    kelompok: 'Kelompok 02',
    namaProgram: 'Sosialisasi Pencegahan Stunting Balita',
    bidang: 'Kesehatan masyarakat',
    tujuan: 'Mengedukasi ibu-ibu pentingnya nutrisi gizi seimbang pada 1000 hari pertama kehidupan',
    sasaran: 'Ibu hamil dan menyusui di Desa Babulu Darat',
    lokasi: 'Posyandu Teratai Indah',
    tanggalRencana: '2026-07-18',
    penanggungJawab: 'Siti Aminah',
    mitra: 'Puskesmas Babulu',
    status: 'selesai',
    catatanDpl: 'Laporan kerja sudah saya terima, pertahankan koordinasi yang baik dengan bidan desa.'
  },
  {
    id: 'pk-4',
    kelompok: 'Kelompok 03',
    namaProgram: 'Pemetaan Batas Wilayah RT Berbasis GIS',
    bidang: 'Profil desa/kelurahan',
    tujuan: 'Menghasilkan peta administrasi RT digital untuk kemudahan pelayanan kelurahan',
    sasaran: 'Aparatur Desa Rintik',
    lokasi: 'Kantor Desa Rintik',
    tanggalRencana: '2026-07-15',
    penanggungJawab: 'Fajar Nugraha',
    mitra: 'Badan Pertanahan/Bappeda',
    status: 'berjalan',
    catatanDpl: 'Segera lakukan konsultasi dengan lurah setempat untuk validasi batas resmi.'
  }
];

export const INITIAL_LAPORAN_HARIAN: LaporanHarian[] = [
  {
    id: 'lh-1',
    tanggal: '2026-07-13',
    kelompok: 'Kelompok 01',
    namaKegiatan: 'Survei dan Pembersihan Lokasi Pojok Literasi',
    lokasiKegiatan: 'Gedung Perpustakaan Desa Babulu Laut',
    waktuKegiatan: '09:00 - 13:00',
    sasaranKegiatan: 'Kondisi fisik ruangan perpustakaan desa',
    jumlahPeserta: 12,
    hasilKegiatan: 'Ruangan berhasil dibersihkan, penataan rak buku dasar telah selesai dilakukan. Buku terkumpul sebanyak 120 eksemplar siap dikelompokkan.',
    kendala: 'Beberapa atap perpustakaan bocor kecil saat hujan deras semalam.',
    solusi: 'Menggeser rak buku ke area yang aman dari tetesan air dan menyarankan pihak desa untuk perbaikan seng.',
    dokumenPendukung: 'survei_literasi.pdf',
    statusValidasi: 'disetujui',
    catatanDpl: 'Solusi yang cepat dan aman. Good job Kelompok 01.'
  },
  {
    id: 'lh-2',
    tanggal: '2026-07-13',
    kelompok: 'Kelompok 02',
    namaKegiatan: 'Persiapan Posyandu Balita & Pembagian PMT',
    lokasiKegiatan: 'Posyandu Desa Babulu Darat',
    waktuKegiatan: '08:00 - 11:30',
    sasaranKegiatan: '42 Balita di lingkungan RW 02',
    jumlahPeserta: 42,
    hasilKegiatan: 'Pembagian Pemberian Makanan Tambahan (PMT) berupa bubur kacang hijau dan telur rebus berjalan lancar. Pengukuran tinggi dan berat badan anak terdokumentasi.',
    kendala: 'Ada beberapa ibu balita yang terlambat datang karena masih di sawah.',
    solusi: 'Tim KKN melakukan kunjungan door-to-door ke sisa 5 rumah balita yang belum sempat hadir.',
    dokumenPendukung: 'posyandu_babulu_darat.pdf',
    statusValidasi: 'disetujui',
    catatanDpl: 'Luar biasa aksi door-to-door yang proaktif. Sangat membanggakan!'
  },
  {
    id: 'lh-3',
    tanggal: '2026-07-14',
    kelompok: 'Kelompok 03',
    namaKegiatan: 'Pengambilan Titik Koordinat Peta Batas RT',
    lokasiKegiatan: 'RT 01 sampai RT 05 Desa Rintik',
    waktuKegiatan: '08:00 - 15:00',
    sasaranKegiatan: 'Batas wilayah terluar masing-masing RT',
    jumlahPeserta: 6,
    hasilKegiatan: 'Berhasil mengumpulkan 24 titik koordinat GPS menggunakan aplikasi Google Maps & Locus Map.',
    kendala: 'Koneksi internet tidak stabil di wilayah RT 04 yang merupakan lembah berbukit.',
    solusi: 'Menggunakan GPS offline tracking dan menyimpan data lokal sebelum disinkronkan di kantor desa.',
    dokumenPendukung: 'data_gps_rt_rintik.docx',
    statusValidasi: 'belum ditinjau',
    catatanDpl: ''
  },
  {
    id: 'lh-4',
    tanggal: '2026-07-12',
    kelompok: 'Kelompok 01',
    namaKegiatan: 'Pendataan Awal UMKM Keripik Singkong Babulu',
    lokasiKegiatan: 'Rumah Produksi Ibu Aminah, RT 04 Babulu Laut',
    waktuKegiatan: '14:00 - 16:30',
    sasaranKegiatan: 'Profil usaha dan kapasitas produksi harian UMKM',
    jumlahPeserta: 5,
    hasilKegiatan: 'Diperoleh profil usaha lengkap, kapasitas produksi 50kg/hari, kendala utama pada kemasan polos tanpa label dan jangkauan pemasaran yang hanya lokal.',
    kendala: 'Pemilik UMKM agak ragu membagikan info omzet karena khawatir pajak.',
    solusi: 'Menjelaskan dengan santun bahwa data murni untuk pengembangan program kerja KKN tanpa kaitan perpajakan resmi.',
    dokumenPendukung: 'pendataan_um_kkn.xlsx',
    statusValidasi: 'perlu direvisi',
    catatanDpl: 'Tolong lengkapi foto produk keripik singkong Ibu Aminah agar laporan lebih komparatif sebelum dan sesudah didesain labelnya.'
  }
];

export const INITIAL_DOKUMENTASI: Dokumentasi[] = [
  {
    id: 'doc-1',
    namaKegiatan: 'Kegiatan Bersih Perpustakaan Pojok Literasi',
    tanggalKegiatan: '2026-07-13',
    kelompok: 'Kelompok 01',
    lokasi: 'Perpustakaan Desa Babulu Laut, Babulu',
    kategori: 'foto',
    fileUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    fileName: 'kegiatan_bersih_literasi_babulu.jpg',
    keterangan: 'Mahasiswa Kelompok 01 bersama Karang Taruna bergotong royong mengecat rak buku dan merapikan ruang baca.',
    namaPengunggah: 'Aisyah Putri'
  },
  {
    id: 'doc-2',
    namaKegiatan: 'Penimbangan Balita dan Pemberian PMT Stunting',
    tanggalKegiatan: '2026-07-13',
    kelompok: 'Kelompok 02',
    lokasi: 'Posyandu Teratai Indah, Babulu Darat',
    kategori: 'foto',
    fileUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    fileName: 'posyandu_stunting_babulu.jpg',
    keterangan: 'Pemberian makanan bergizi tambahan buatan mahasiswa KKN untuk balita terindikasi gizi kurang.',
    namaPengunggah: 'Siti Aminah'
  },
  {
    id: 'doc-3',
    namaKegiatan: 'Dokumen Video Pengenalan Profil Desa Babulu Laut',
    tanggalKegiatan: '2026-07-10',
    kelompok: 'Kelompok 01',
    lokasi: 'Kantor Kepala Desa Babulu Laut, Babulu',
    kategori: 'video',
    fileUrl: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    fileName: 'video_profile_desa_babulu_laut.mp4',
    keterangan: 'Teaser video profil desa untuk diunggah ke website resmi Kabupaten Penajam Paser Utara.',
    namaPengunggah: 'Rahmat Hidayat'
  }
];

export const INITIAL_NOTIFICATIONS: KknNotification[] = [
  {
    id: 'notif-1',
    title: 'Deadline Laporan Harian',
    message: 'Setiap kelompok wajib mengunggah laporan harian paling lambat pukul 21:00 WITA setiap hari kegiatan.',
    date: '2026-07-14',
    read: false
  },
  {
    id: 'notif-2',
    title: 'Validasi Program Kerja oleh DPL',
    message: 'DPL Dr. H. Rais Abdullah, MA., Ph.D memberikan catatan revisi pada Program Kerja Kelompok 01.',
    date: '2026-07-13',
    kelompok: 'Kelompok 01',
    read: false
  },
  {
    id: 'notif-3',
    title: 'Pengumpulan Dokumen Pendukung KKN',
    message: 'LP2M mengingatkan pengunggahan Surat Izin Lokasi dan Surat Tugas paling lambat minggu ini.',
    date: '2026-07-12',
    read: true
  }
];
