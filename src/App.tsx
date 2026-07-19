/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  INITIAL_PESERTA, 
  INITIAL_PRESENSI, 
  INITIAL_PROGRAM_KERJA, 
  INITIAL_LAPORAN_HARIAN, 
  INITIAL_DOKUMENTASI, 
  INITIAL_NOTIFICATIONS 
} from './data/initialData';
import { Peserta, Presensi, ProgramKerja, LaporanHarian, Dokumentasi, KknNotification, UserSession, ValidasiStatus } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import PesertaView from './components/PesertaView';
import PresensiView from './components/PresensiView';
import ProgjaView from './components/ProgjaView';
import LaporanView from './components/LaporanView';
import DokumentasiView from './components/DokumentasiView';
import PengaturanView from './components/PengaturanView';
import { 
  initializeCollectionWithFallback, 
  subscribeCollection, 
  saveDocument, 
  deleteDocument 
} from './lib/firestoreService';

export default function App() {
  
  // Navigation
  const [isProductionMode, setIsProductionMode] = useState<boolean>(() => {
    return localStorage.getItem('sim_kkn_production_mode') === 'true';
  });

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);

  // Core Persistent States with Initial Fallbacks
  const [session, setSession] = useState<UserSession>(() => {
    const saved = localStorage.getItem('sim_kkn_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && parsed.name && (parsed.name.includes('Masjaya') || parsed.name.includes('Mas Jaya'))) {
          parsed.name = parsed.name.includes('(LP2M)') ? 'Kiswanto, S.Hut., MP., Ph.D. (LP2M)' : 'Kiswanto, S.Hut., MP., Ph.D.';
          localStorage.setItem('sim_kkn_session', JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {
        // Fallback if parse fails
      }
    }
    return {
      role: 'admin',
      name: 'Kiswanto, S.Hut., MP., Ph.D.',
      email: 'lp2m.admin@unmul.ac.id'
    };
  });

  const [pesertaList, setPesertaList] = useState<Peserta[]>(() => {
    const saved = localStorage.getItem('sim_kkn_peserta');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some(p => p.id === 'p-1' || p.id === 'p-2')) {
          localStorage.removeItem('sim_kkn_peserta');
          return [];
        }
        return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [presensiList, setPresensiList] = useState<Presensi[]>(() => {
    const saved = localStorage.getItem('sim_kkn_presensi');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some(p => p.id === 'pr-1' || p.id === 'pr-2')) {
          localStorage.removeItem('sim_kkn_presensi');
          return [];
        }
        return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [progjaList, setProgjaList] = useState<ProgramKerja[]>(() => {
    const saved = localStorage.getItem('sim_kkn_progja');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some(p => p.id === 'pk-1' || p.id === 'pk-2')) {
          localStorage.removeItem('sim_kkn_progja');
          return [];
        }
        return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [laporanList, setLaporanList] = useState<LaporanHarian[]>(() => {
    const saved = localStorage.getItem('sim_kkn_laporan');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some(p => p.id === 'lh-1' || p.id === 'lh-2')) {
          localStorage.removeItem('sim_kkn_laporan');
          return [];
        }
        return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [dokumentasiList, setDokumentasiList] = useState<Dokumentasi[]>(() => {
    const saved = localStorage.getItem('sim_kkn_dokumentasi');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some(p => p.id === 'doc-1' || p.id === 'doc-2')) {
          localStorage.removeItem('sim_kkn_dokumentasi');
          return [];
        }
        return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [notifications, setNotifications] = useState<KknNotification[]>(() => {
    const saved = localStorage.getItem('sim_kkn_notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.some(p => p.id === 'notif-1' || p.id === 'notif-2')) {
          localStorage.removeItem('sim_kkn_notifications');
          return [];
        }
        return parsed;
      } catch (e) {}
    }
    return [];
  });

  // Sync state to localStorage on any changes
  useEffect(() => {
    localStorage.setItem('sim_kkn_session', JSON.stringify(session));
  }, [session]);

  useEffect(() => {
    localStorage.setItem('sim_kkn_peserta', JSON.stringify(pesertaList));
  }, [pesertaList]);

  useEffect(() => {
    localStorage.setItem('sim_kkn_presensi', JSON.stringify(presensiList));
  }, [presensiList]);

  useEffect(() => {
    localStorage.setItem('sim_kkn_progja', JSON.stringify(progjaList));
  }, [progjaList]);

  useEffect(() => {
    localStorage.setItem('sim_kkn_laporan', JSON.stringify(laporanList));
  }, [laporanList]);

  useEffect(() => {
    localStorage.setItem('sim_kkn_dokumentasi', JSON.stringify(dokumentasiList));
  }, [dokumentasiList]);

  useEffect(() => {
    localStorage.setItem('sim_kkn_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Real-time Firebase Syncing
  const [isFirebaseSyncing, setIsFirebaseSyncing] = useState<boolean>(true);

  useEffect(() => {
    async function setupFirestore() {
      // 1. Initial Seeding of data (if collections are empty and we are not in Production Mode)
      if (!isProductionMode) {
        await initializeCollectionWithFallback('peserta', INITIAL_PESERTA);
        await initializeCollectionWithFallback('presensi', INITIAL_PRESENSI);
        await initializeCollectionWithFallback('progja', INITIAL_PROGRAM_KERJA);
        await initializeCollectionWithFallback('laporan', INITIAL_LAPORAN_HARIAN);
        await initializeCollectionWithFallback('dokumentasi', INITIAL_DOKUMENTASI);
        await initializeCollectionWithFallback('notifications', INITIAL_NOTIFICATIONS);
      }

      // 2. Real-time Subscriptions
      const unsubPeserta = subscribeCollection<Peserta>('peserta', (items) => {
        setPesertaList(items);
      });

      const unsubPresensi = subscribeCollection<Presensi>('presensi', (items) => {
        // Sort newest first by id/timestamp
        const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id));
        setPresensiList(sorted);
      });

      const unsubProgja = subscribeCollection<ProgramKerja>('progja', (items) => {
        const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id));
        setProgjaList(sorted);
      });

      const unsubLaporan = subscribeCollection<LaporanHarian>('laporan', (items) => {
        const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id));
        setLaporanList(sorted);
      });

      const unsubDokumentasi = subscribeCollection<Dokumentasi>('dokumentasi', (items) => {
        const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id));
        setDokumentasiList(sorted);
      });

      const unsubNotifications = subscribeCollection<KknNotification>('notifications', (items) => {
        const sorted = [...items].sort((a, b) => b.id.localeCompare(a.id));
        setNotifications(sorted);
      });

      setIsFirebaseSyncing(false);

      return () => {
        unsubPeserta();
        unsubPresensi();
        unsubProgja();
        unsubLaporan();
        unsubDokumentasi();
        unsubNotifications();
      };
    }

    setupFirestore();
  }, [isProductionMode]);

  // Adjust sidebar responsive display based on window width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Action: Add Student
  const handleAddPeserta = async (newPeserta: Omit<Peserta, 'id'>) => {
    const item: Peserta = {
      ...newPeserta,
      id: `p-${Date.now()}`
    };
    await saveDocument('peserta', item);
  };

  // Action: Edit Student
  const handleEditPeserta = async (id: string, updatedFields: Partial<Peserta>) => {
    const original = pesertaList.find(p => p.id === id);
    if (original) {
      const item = { ...original, ...updatedFields };
      await saveDocument('peserta', item);
    }
  };

  // Action: Delete Student
  const handleDeletePeserta = async (id: string) => {
    await deleteDocument('peserta', id);
  };

  // Action: Add Attendance Check-In
  const handleAddPresensi = async (newPresensi: Omit<Presensi, 'id'>) => {
    const item: Presensi = {
      ...newPresensi,
      id: `pr-${Date.now()}`
    };
    await saveDocument('presensi', item);

    // Create automatic system notification
    const newAlert: KknNotification = {
      id: `notif-${Date.now()}`,
      title: 'Presensi Harian Terkirim',
      message: `${newPresensi.namaMahasiswa} (${newPresensi.kelompok}) telah melakukan check-in kesehatan & lokasi harian.`,
      date: newPresensi.tanggal,
      kelompok: newPresensi.kelompok,
      read: false
    };
    await saveDocument('notifications', newAlert);
  };

  // Action: Add Work Program
  const handleAddProgja = async (newProgja: Omit<ProgramKerja, 'id' | 'catatanDpl'>) => {
    const item: ProgramKerja = {
      ...newProgja,
      id: `pk-${Date.now()}`,
      catatanDpl: ''
    };
    await saveDocument('progja', item);

    // System Notification
    const newAlert: KknNotification = {
      id: `notif-${Date.now()}`,
      title: 'Program Kerja Baru',
      message: `${newProgja.kelompok} mendaftarkan program kerja baru: "${newProgja.namaProgram}".`,
      date: newProgja.tanggalRencana,
      kelompok: newProgja.kelompok,
      read: false
    };
    await saveDocument('notifications', newAlert);
  };

  // Action: Edit Work Program (DPL review or student update)
  const handleEditProgja = async (id: string, updatedFields: Partial<ProgramKerja>) => {
    const original = progjaList.find(p => p.id === id);
    if (original) {
      const item = { ...original, ...updatedFields };
      await saveDocument('progja', item);
      
      // Create automatic notification if DPL updated the program status or comments
      if (updatedFields.catatanDpl !== undefined) {
        const newAlert: KknNotification = {
          id: `notif-${Date.now()}`,
          title: 'Tanggapan DPL Program Kerja',
          message: `DPL memberikan catatan bimbingan baru untuk program "${original.namaProgram}".`,
          date: '2026-07-14',
          kelompok: original.kelompok,
          read: false
        };
        await saveDocument('notifications', newAlert);
      }
    }
  };

  // Action: Delete Work Program
  const handleDeleteProgja = async (id: string) => {
    await deleteDocument('progja', id);
  };

  // Action: Submit Daily Report
  const handleAddLaporan = async (newLaporan: Omit<LaporanHarian, 'id' | 'statusValidasi' | 'catatanDpl'>) => {
    const item: LaporanHarian = {
      ...newLaporan,
      id: `lh-${Date.now()}`,
      statusValidasi: 'belum ditinjau',
      catatanDpl: ''
    };
    await saveDocument('laporan', item);

    // Trigger alert
    const newAlert: KknNotification = {
      id: `notif-${Date.now()}`,
      title: 'Laporan Masuk',
      message: `${newLaporan.kelompok} mengirimkan laporan harian kegiatan: "${newLaporan.namaKegiatan}".`,
      date: newLaporan.tanggal,
      kelompok: newLaporan.kelompok,
      read: false
    };
    await saveDocument('notifications', newAlert);
  };

  // Action: Validate Daily Report (DPL approves or requests revision)
  const handleValidateLaporan = async (id: string, status: ValidasiStatus, catatan: string) => {
    const original = laporanList.find(l => l.id === id);
    if (original) {
      const item = { ...original, statusValidasi: status, catatanDpl: catatan };
      await saveDocument('laporan', item);

      // Automated notification to group
      const newAlert: KknNotification = {
        id: `notif-${Date.now()}`,
        title: `Laporan ${status.toUpperCase()}`,
        message: `Laporan "${original.namaKegiatan}" telah ditinjau DPL. Status: ${status}. Catatan: ${catatan || '-'}`,
        date: '2026-07-14',
        kelompok: original.kelompok,
        read: false
      };
      await saveDocument('notifications', newAlert);
    }
  };

  // Action: Upload Documentation
  const handleAddDokumentasi = async (newDok: Omit<Dokumentasi, 'id'>) => {
    const item: Dokumentasi = {
      ...newDok,
      id: `doc-${Date.now()}`
    };
    await saveDocument('dokumentasi', item);
  };

  // Action: Delete Documentation
  const handleDeleteDokumentasi = async (id: string) => {
    await deleteDocument('dokumentasi', id);
  };

  // Notification center clear
  const handleMarkAllRead = async () => {
    for (const n of notifications) {
      if (!n.read) {
        await saveDocument('notifications', { ...n, read: true });
      }
    }
  };

  // Clear local storage and reset to factory defaults
  const handleResetDatabase = async () => {
    if (confirm('Apakah Anda ingin mereset seluruh database simulasi ke setelan pabrik? Tindakan ini akan mengembalikan data bawaan.')) {
      setIsFirebaseSyncing(true);

      const clearAndSeed = async (collectionName: string, initialData: any[]) => {
        const currentList = collectionName === 'peserta' ? pesertaList 
          : collectionName === 'presensi' ? presensiList 
          : collectionName === 'progja' ? progjaList 
          : collectionName === 'laporan' ? laporanList 
          : collectionName === 'dokumentasi' ? dokumentasiList 
          : notifications;
        
        for (const item of currentList) {
          try {
            await deleteDocument(collectionName, item.id);
          } catch(e) {}
        }
        
        for (const item of initialData) {
          try {
            await saveDocument(collectionName, item);
          } catch(e) {}
        }
      };

      await clearAndSeed('peserta', INITIAL_PESERTA);
      await clearAndSeed('presensi', INITIAL_PRESENSI);
      await clearAndSeed('progja', INITIAL_PROGRAM_KERJA);
      await clearAndSeed('laporan', INITIAL_LAPORAN_HARIAN);
      await clearAndSeed('dokumentasi', INITIAL_DOKUMENTASI);
      await clearAndSeed('notifications', INITIAL_NOTIFICATIONS);

      setIsFirebaseSyncing(false);
      setCurrentView('dashboard');
      alert('Database Firebase & Local Storage berhasil direset ke setelan awal!');
    }
  };

  // Toggle official production mode vs demo sandbox mode
  const handleToggleProductionMode = async (enabled: boolean) => {
    setIsFirebaseSyncing(true);
    localStorage.setItem('sim_kkn_production_mode', enabled ? 'true' : 'false');
    setIsProductionMode(enabled);

    if (enabled) {
      // Clear Firestore completely to start with clean state
      const clearAndEmpty = async (collectionName: string, items: any[]) => {
        for (const item of items) {
          try {
            await deleteDocument(collectionName, item.id);
          } catch(e) {}
        }
      };

      await clearAndEmpty('peserta', pesertaList);
      await clearAndEmpty('presensi', presensiList);
      await clearAndEmpty('progja', progjaList);
      await clearAndEmpty('laporan', laporanList);
      await clearAndEmpty('dokumentasi', dokumentasiList);
      await clearAndEmpty('notifications', notifications);

      // Clear client state
      setPesertaList([]);
      setPresensiList([]);
      setProgjaList([]);
      setLaporanList([]);
      setDokumentasiList([]);
      setNotifications([]);
    } else {
      // If switching back to demo, seed with fallbacks
      await initializeCollectionWithFallback('peserta', INITIAL_PESERTA);
      await initializeCollectionWithFallback('presensi', INITIAL_PRESENSI);
      await initializeCollectionWithFallback('progja', INITIAL_PROGRAM_KERJA);
      await initializeCollectionWithFallback('laporan', INITIAL_LAPORAN_HARIAN);
      await initializeCollectionWithFallback('dokumentasi', INITIAL_DOKUMENTASI);
      await initializeCollectionWithFallback('notifications', INITIAL_NOTIFICATIONS);
    }

    setIsFirebaseSyncing(false);
    setCurrentView('dashboard');
  };

  // Handle Logout
  const handleLogout = () => {
    if (confirm('Apakah Anda ingin keluar dari sesi simulasi aktif ini?')) {
      setSession({
        role: 'mahasiswa',
        name: 'Anggota Mahasiswa',
        email: 'mahasiswa@unmul.ac.id',
        nim: '',
        kelompok: 'Kelompok 01'
      });
      setCurrentView('pengaturan');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-sans">
      
      {/* Sidebar Navigation */}
      {isSidebarOpen && (
        <div className="fixed lg:static inset-y-0 left-0 z-50 shrink-0">
          <Sidebar 
            currentView={currentView}
            onNavigate={(v) => {
              setCurrentView(v);
              // Auto close sidebar drawer on mobile
              if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
              }
            }}
            session={session}
            pesertaCount={pesertaList.length}
            unresolvedReportsCount={laporanList.filter(l => l.statusValidasi === 'belum ditinjau' || l.statusValidasi === 'perlu direvisi').length}
            unreadNotifCount={notifications.filter(n => !n.read).length}
            onLogout={handleLogout}
          />
        </div>
      )}

      {/* Sidebar background overlay for mobile drawer */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs z-40 lg:hidden"
        />
      )}

      {/* Main Container Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Upper Header bar */}
        <Header 
          currentView={currentView}
          session={session}
          onChangeSession={setSession}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isProductionMode={isProductionMode}
        />

        {/* Dynamic Inner View Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6" id="view-container">
          <div className="max-w-7xl mx-auto pb-10">
            {currentView === 'dashboard' && (
              <DashboardView 
                pesertaList={pesertaList}
                presensiList={presensiList}
                progjaList={progjaList}
                laporanList={laporanList}
                dokumentasiList={dokumentasiList}
                session={session}
                onNavigate={setCurrentView}
                isProductionMode={isProductionMode}
              />
            )}

            {currentView === 'data' && (
              <PesertaView 
                pesertaList={pesertaList}
                session={session}
                onAddPeserta={handleAddPeserta}
                onEditPeserta={handleEditPeserta}
                onDeletePeserta={handleDeletePeserta}
              />
            )}

            {currentView === 'presensi' && (
              <PresensiView 
                presensiList={presensiList}
                pesertaList={pesertaList}
                session={session}
                onAddPresensi={handleAddPresensi}
              />
            )}

            {currentView === 'progja' && (
              <ProgjaView 
                progjaList={progjaList}
                session={session}
                onAddProgja={handleAddProgja}
                onEditProgja={handleEditProgja}
                onDeleteProgja={handleDeleteProgja}
              />
            )}

            {currentView === 'laporan' && (
              <LaporanView 
                laporanList={laporanList}
                session={session}
                onAddLaporan={handleAddLaporan}
                onValidateLaporan={handleValidateLaporan}
              />
            )}

            {currentView === 'dokumentasi' && (
              <DokumentasiView 
                dokumentasiList={dokumentasiList}
                session={session}
                onAddDokumentasi={handleAddDokumentasi}
                onDeleteDokumentasi={handleDeleteDokumentasi}
              />
            )}

            {currentView === 'pengaturan' && (
              <PengaturanView 
                session={session}
                onChangeSession={setSession}
                onResetDatabase={handleResetDatabase}
                isProductionMode={isProductionMode}
                onToggleProductionMode={handleToggleProductionMode}
                pesertaList={pesertaList}
                onEditPeserta={handleEditPeserta}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

