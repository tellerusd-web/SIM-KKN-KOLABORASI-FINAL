/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Bell, 
  Menu, 
  ChevronDown, 
  ShieldAlert, 
  User, 
  CalendarClock, 
  CheckCircle,
  X,
  Sparkles,
  Info
} from 'lucide-react';
import { UserSession, KknNotification } from '../types';
import { KELOMPOK_LIST, DPL_LIST } from '../data/initialData';

interface HeaderProps {
  currentView: string;
  session: UserSession;
  onChangeSession: (session: UserSession) => void;
  notifications: KknNotification[];
  onMarkAllRead: () => void;
  onToggleSidebar: () => void;
  isProductionMode?: boolean;
}

export default function Header({
  currentView,
  session,
  onChangeSession,
  notifications,
  onMarkAllRead,
  onToggleSidebar,
  isProductionMode = false
}: HeaderProps) {
  
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Map view ID to human title
  const viewTitles: Record<string, string> = {
    dashboard: 'Dasbor Portal KKN',
    data: 'Direktori Data Peserta',
    presensi: 'Formulir Presensi Harian',
    progja: 'Rencana Program Kerja (Progja)',
    laporan: 'Validasi Laporan Harian',
    dokumentasi: 'Media & Dokumentasi Kegiatan',
    pengaturan: 'Pengaturan Sesi Akun'
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Simple quick role switcher handler for preview evaluation
  const handleQuickSwitch = (role: 'admin' | 'dpl' | 'ketua' | 'mahasiswa') => {
    const defaultSessions = {
      admin: {
        role: 'admin' as const,
        name: 'Prof. Dr. H. Masjaya, M.Si. (LP2M)',
        email: 'lp2m@unmul.ac.id'
      },
      dpl: {
        role: 'dpl' as const,
        name: 'Dr. Rais Abdullah',
        email: 'rais.abdullah@unmul.ac.id',
        dplName: 'Dr. Rais Abdullah'
      },
      ketua: {
        role: 'ketua' as const,
        name: 'Rahmat Hidayat (Ketua)',
        email: 'rahmat.hidayat@unmul.ac.id',
        nim: '2109106001',
        kelompok: 'Kelompok 01'
      },
      mahasiswa: {
        role: 'mahasiswa' as const,
        name: 'Aisyah Putri (Anggota)',
        email: 'aisyah.putri@unmul.ac.id',
        nim: '2109106012',
        kelompok: 'Kelompok 01'
      }
    };
    onChangeSession(defaultSessions[role]);
    setIsProfileOpen(false);
  };

  return (
    <header className="bg-white border-b border-slate-100 h-16 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      
      {/* Left section: Title & Menu Trigger */}
      <div className="flex items-center gap-3">
        <button 
          onClick={onToggleSidebar}
          className="p-1.5 hover:bg-slate-50 text-slate-500 rounded-lg lg:hidden cursor-pointer"
        >
          <Menu size={20} />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-slate-800 text-sm md:text-base leading-tight">
              {viewTitles[currentView] || 'SIM KKN Kolaborasi'}
            </h2>
            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border border-emerald-200 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Firebase Live {isProductionMode ? '(Produksi)' : '(Demo)'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
            Kalimantan Timur • Universitas Mulawarman Terpadu
          </p>
        </div>
      </div>

      {/* Right section: Quick role switcher, Notification & Profile */}
      <div className="flex items-center gap-2.5">
        
        {/* Quick Role Select Pill for easy evaluation */}
        <div className="hidden md:flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-1 rounded-lg">
          <span className="text-[9px] font-bold uppercase text-slate-400 px-1.5">Sesi:</span>
          {(['admin', 'dpl', 'ketua', 'mahasiswa'] as const).map((r) => {
            const isActive = session.role === r;
            return (
              <button
                key={r}
                onClick={() => handleQuickSwitch(r)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-[#1E3A8A] text-white shadow-3xs' 
                    : 'text-slate-500 hover:bg-slate-200/60'
                }`}
              >
                {r === 'admin' ? 'LP2M' : r === 'ketua' ? 'Ketua' : r}
              </button>
            );
          })}
        </div>

        {/* Notifikasi Bell with Dropdown */}
        <div className="relative">
          <button 
            onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
            className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg relative cursor-pointer"
            title="Pusat Notifikasi Deadline & Validasi"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifikasi Dropdown Panel */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-40">
              <div className="px-4 py-3 bg-slate-50 border-b flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <CalendarClock className="text-blue-700 font-semibold" size={14} />
                  <span className="font-bold text-slate-800 text-xs">Pemberitahuan Sistem ({unreadCount})</span>
                </div>
                {unreadCount > 0 && (
                  <button 
                    onClick={onMarkAllRead}
                    className="text-[10px] font-bold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
                  >
                    Tandai Semua Dibaca
                  </button>
                )}
              </div>

              {/* List of alerts */}
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-50">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    <CheckCircle className="mx-auto text-slate-300 mb-1" size={24} />
                    Tidak ada notifikasi baru
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-3.5 text-left text-xs space-y-1 hover:bg-slate-50 transition-colors ${
                        n.read ? 'opacity-70 bg-white' : 'bg-blue-50/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">{n.title}</span>
                        <span className="text-[9px] text-slate-400 font-medium">{n.date}</span>
                      </div>
                      <p className="text-slate-500 leading-normal text-[11px]">{n.message}</p>
                      {n.kelompok && (
                        <span className="inline-block bg-blue-100 text-blue-800 font-bold text-[8px] px-1.5 py-0.2 rounded mt-1 uppercase">
                          {n.kelompok}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Quick warning of deadline */}
              <div className="p-2.5 bg-amber-50 text-[10px] text-amber-800 flex items-start gap-1.5 border-t border-amber-100">
                <ShieldAlert size={12} className="shrink-0 text-amber-600 mt-0.5" />
                <span>Deadline Laporan Harian: <strong>Setiap malam pukul 21:00 WITA</strong>.</span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Action Menu */}
        <div className="relative">
          <button 
            onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
            className="flex items-center gap-1.5 p-1 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 border text-blue-800 flex items-center justify-center font-bold text-xs shrink-0">
              {session.name.charAt(0)}
            </div>
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2.5 w-56 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-40 text-xs">
              <div className="p-3.5 border-b bg-slate-50/50">
                <p className="font-bold text-slate-800">{session.name}</p>
                <p className="text-slate-400 text-[10px] mt-0.5 font-mono truncate">{session.email}</p>
              </div>

              {/* Quick preset changer within the menu */}
              <div className="p-2.5 space-y-1.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block px-2">Ganti Peran Instan</span>
                <button 
                  onClick={() => handleQuickSwitch('admin')}
                  className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-lg font-semibold text-slate-700 flex items-center justify-between"
                >
                  <span>Admin LP2M</span>
                  {session.role === 'admin' && <span className="w-1.5 h-1.5 rounded-full bg-blue-900"></span>}
                </button>
                <button 
                  onClick={() => handleQuickSwitch('dpl')}
                  className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-lg font-semibold text-slate-700 flex items-center justify-between"
                >
                  <span>DPL (Pembimbing)</span>
                  {session.role === 'dpl' && <span className="w-1.5 h-1.5 rounded-full bg-blue-900"></span>}
                </button>
                <button 
                  onClick={() => handleQuickSwitch('ketua')}
                  className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-lg font-semibold text-slate-700 flex items-center justify-between"
                >
                  <span>Ketua Kelompok</span>
                  {session.role === 'ketua' && <span className="w-1.5 h-1.5 rounded-full bg-blue-900"></span>}
                </button>
                <button 
                  onClick={() => handleQuickSwitch('mahasiswa')}
                  className="w-full text-left px-2 py-1.5 hover:bg-slate-50 rounded-lg font-semibold text-slate-700 flex items-center justify-between"
                >
                  <span>Mahasiswa Anggota</span>
                  {session.role === 'mahasiswa' && <span className="w-1.5 h-1.5 rounded-full bg-blue-900"></span>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
