/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck2, 
  FolderGit2, 
  ClipboardList, 
  Image, 
  UserCog, 
  LogOut,
  GraduationCap
} from 'lucide-react';
import { UserSession } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  session: UserSession;
  pesertaCount: number;
  unresolvedReportsCount: number;
  unreadNotifCount: number;
  onLogout: () => void;
}

export default function Sidebar({
  currentView,
  onNavigate,
  session,
  pesertaCount,
  unresolvedReportsCount,
  unreadNotifCount,
  onLogout
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
    { id: 'data', label: 'Data Peserta', icon: Users, badge: pesertaCount },
    { id: 'presensi', label: 'Presensi Harian', icon: CalendarCheck2 },
    { id: 'progja', label: 'Program Kerja', icon: FolderGit2 },
    { id: 'laporan', label: 'Laporan Harian', icon: ClipboardList, badge: unresolvedReportsCount > 0 ? unresolvedReportsCount : undefined, badgeColor: 'bg-amber-500' },
    { id: 'dokumentasi', label: 'Dokumentasi', icon: Image },
    { id: 'pengaturan', label: 'Pengaturan Akun', icon: UserCog, badge: unreadNotifCount > 0 ? unreadNotifCount : undefined, badgeColor: 'bg-teal-500' },
  ];

  return (
    <aside className="w-64 bg-gradient-to-b from-emerald-800 via-emerald-700 to-amber-500 text-white h-full flex flex-col justify-between border-r border-emerald-800/30">
      {/* Brand Logo & Name */}
      <div>
        <div className="p-6 border-b border-white/10">
          <h1 className="font-extrabold text-lg text-amber-200 tracking-tight leading-tight">SIM KKN</h1>
          <p className="text-xs text-white/90 font-normal">Kolaborasi Kalimantan Timur</p>
        </div>

        {/* User Info Card in Sidebar */}
        <div className="p-4 mx-4 my-4 bg-white/10 rounded-lg border border-white/10 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs shrink-0">
            {session.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{session.name}</p>
            <span className="inline-block bg-white/10 text-amber-200 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase mt-1">
              {session.role}
            </span>
          </div>
        </div>

        {/* Navigation items list */}
        <nav className="space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-all cursor-pointer border-l-4 ${
                  isActive 
                    ? 'bg-white/15 text-white border-l-amber-200' 
                    : 'text-white/80 hover:bg-white/10 hover:text-white border-l-transparent'
                }`}
                id={`menu-${item.id}`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={16} className={isActive ? 'text-white' : 'text-white/70'} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${item.badgeColor || 'bg-white/10'} text-white`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Log out */}
      <div className="p-4 border-t border-white/10">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Keluar Sesi</span>
        </button>
        <p className="text-[9px] text-white/40 text-center mt-3 font-medium">
          UNMUL / KKN-K Kaltim © 2026
        </p>
      </div>
    </aside>
  );
}
