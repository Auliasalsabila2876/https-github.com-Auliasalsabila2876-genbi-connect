/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarDays, 
  QrCode, 
  FileText, 
  MessageSquare, 
  Briefcase, 
  Image, 
  BookOpen, 
  Award, 
  Megaphone,
  LogOut,
  Bot,
  User as UserIcon,
  ShieldAlert
} from 'lucide-react';
import { User } from '../types';
// @ts-ignore
import genbiLogo from '../assets/images/genbi_logo_jatim_1780389806185.png';

interface SidebarProps {
  user: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ user, activeTab, setActiveTab, onLogout }: SidebarProps) {
  // Build professional navigation lists corresponding precisely to role privileges
  const isAdminOrPengurus = user?.role === 'admin' || user?.role === 'pengurus';
  
  const menuItems = isAdminOrPengurus 
    ? [
        { id: 'dashboard', label: 'Dashboard Statistik', icon: LayoutDashboard },
        { id: 'members', label: 'Manajemen Anggota', icon: Users },
        { id: 'events', label: 'Manajemen Event', icon: CalendarDays },
        { id: 'scanner', label: 'Absensi QR Code', icon: QrCode },
        { id: 'announcements', label: 'Pengumuman', icon: Megaphone },
        { id: 'forum', label: 'Forum Diskusi', icon: MessageSquare },
        { id: 'programs', label: 'Program Kerja', icon: Briefcase },
        { id: 'materials', label: 'Bank Materi', icon: BookOpen },
        { id: 'gallery', label: 'Galeri Kegiatan', icon: Image },
        { id: 'certificates', label: 'Sertifikat Digital', icon: Award },
        { id: 'ai-assistant', label: 'AI Assistant', icon: Bot },
        { id: 'calendar', label: 'Kalender Organisasi', icon: CalendarDays },
        { id: 'reports', label: 'Laporan & Statistik', icon: FileText }
      ]
    : [
        { id: 'dashboard', label: 'Profil & Poin', icon: UserIcon },
        { id: 'events', label: 'Jadwal & Agenda', icon: CalendarDays },
        { id: 'announcements', label: 'Pengumuman', icon: Megaphone },
        { id: 'forum', label: 'Forum Diskusi', icon: MessageSquare },
        { id: 'materials', label: 'Bank Materi', icon: BookOpen },
        { id: 'certificates', label: 'Sertifikat & Riwayat', icon: Award },
        { id: 'ai-assistant', label: 'AI Assistant', icon: Bot }
      ];

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'admin': return 'bg-red-600/25 text-white border border-red-500/30';
      case 'pengurus': return 'bg-amber-600/25 text-white border border-amber-500/30';
      default: return 'bg-emerald-600/25 text-white border border-emerald-500/30';
    }
  };

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case 'admin': return 'Administrator';
      case 'pengurus': return 'Pengurus Harian';
      default: return 'Anggota Aktif';
    }
  };

  return (
    <aside id="sidebar-container" className="fixed top-0 left-0 z-40 w-60 h-screen transition-transform -translate-x-full md:translate-x-0 bg-[#0047AB] text-white flex flex-col justify-between shadow-xl">
      {/* Header Branding */}
      <div className="p-4 border-b border-[#003c91]/40 bg-[#003ca2]">
        <div className="flex items-center space-x-3">
          <img 
            src={genbiLogo} 
            alt="GenBI Jawa Timur" 
            className="w-11 h-11 rounded-full bg-white p-1.5 border border-white/20 object-contain shrink-0 shadow-md"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="text-sm font-black text-white tracking-tight leading-none">GenBI Jatim</h1>
            <p className="text-[9px] text-[#D4AF37] font-mono tracking-wider uppercase mt-1">Jawa Timur Connect</p>
          </div>
        </div>
      </div>

      {/* Active User Card Profile */}
      {user && (
        <div className="px-4 py-4 bg-[#003ca2]/30 border-b border-[#003c91]/40">
          <div className="flex items-center space-x-3">
            <img 
              id="sidebar-avatar"
              src={user.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=neutral'} 
              alt={user.name} 
              className="w-10 h-10 rounded-full border-2 border-[#D4AF37] bg-[#0047AB] object-cover shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-bold text-white truncate leading-snug">{user.name}</h4>
              <p className="text-[10px] text-white/70 truncate mt-0.5">{user.university || 'Bank Indonesia'}</p>
              <div className="flex flex-wrap gap-1 items-center mt-1.5">
                <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded ${getRoleBadgeColor(user.role)}`}>
                  {getRoleLabel(user.role)}
                </span>
                <span className="text-[9px] font-mono text-white bg-[#D4AF37] px-1 rounded font-bold">
                  ★ {user.points} Pts
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation List */}
      <nav id="sidebar-nav" className="flex-1 overflow-y-auto py-4 px-2 space-y-1 scrollbar-thin scrollbar-thumb-[#003c91]">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-link-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 text-left ${
                isActive 
                  ? 'bg-white text-[#0047AB] shadow-lg shadow-black/10' 
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 mr-2.5 shrink-0 ${isActive ? 'text-[#0047AB]' : 'text-white/80 group-hover:text-white'}`} />
              <span className="truncate">{item.label}</span>
              {item.id === 'ai-assistant' && !isActive && (
                <span className="ml-auto inline-flex items-center rounded bg-white/20 px-1 py-0.5 text-[8px] font-mono font-bold text-white uppercase">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Control Action */}
      <div className="p-3 border-t border-[#003c91]/40 bg-[#003ca2]/25">
        <button
          id="btn-logout"
          onClick={onLogout}
          className="w-full flex items-center px-3 py-2 text-xs font-bold rounded-lg text-red-200 hover:text-white hover:bg-red-600/20 border border-transparent hover:border-red-500/15 transition-all text-left"
        >
          <LogOut className="w-4 h-4 mr-2.5 text-red-200 shrink-0" />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </aside>
  );
}
