/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building, 
  CalendarDays, 
  Award, 
  Flame, 
  TrendingUp, 
  PlusCircle, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  UserPlus 
} from 'lucide-react';
import { OrganizationStats, User, Event, WorkProgram } from '../types';

interface StatsDashboardProps {
  stats: OrganizationStats | null;
  user: User | null;
  leaderboard: User[];
  events: Event[];
  programs: WorkProgram[];
  token: string | null;
  onRefresh: () => void;
}

export default function StatsDashboard({ 
  stats, 
  user, 
  leaderboard, 
  events, 
  programs, 
  token, 
  onRefresh 
}: StatsDashboardProps) {
  
  // States for point allocation modal / actions
  const [awardUser, setAwardUser] = useState('');
  const [awardPoints, setAwardPoints] = useState(50);
  const [awardReason, setAwardReason] = useState('');
  const [awardType, setAwardType] = useState<'earn' | 'redeem' | 'penalty'>('earn');
  const [isAwarding, setIsAwarding] = useState(false);
  const [awardError, setAwardError] = useState('');
  const [awardSuccess, setAwardSuccess] = useState('');

  if (!stats) return null;

  const getDivisionColor = (div: string) => {
    switch (div.toLowerCase()) {
      case 'pendidikan': return 'bg-blue-500';
      case 'kewirausahaan': return 'bg-amber-600';
      case 'sosial': case 'sosial lingkungan': return 'bg-emerald-500';
      default: return 'bg-purple-500';
    }
  };

  const handleAwardPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardUser || !awardReason || !awardPoints) {
      setAwardError('Harap lengkapi semua isian formulir.');
      return;
    }

    setIsAwarding(true);
    setAwardError('');
    setAwardSuccess('');

    try {
      const res = await fetch(`/api/members/${awardUser}/points`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          pointsChange: Number(awardPoints),
          activityName: awardReason,
          type: awardType
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengubah perolehan poin anggota.');
      }

      setAwardSuccess('Poin berhasil diatribusikan ke database!');
      setAwardReason('');
      setAwardUser('');
      onRefresh(); // Trigger data refresh
    } catch (err: any) {
      setAwardError(err.message || 'Terjadi hambatan koneksi.');
    } finally {
      setIsAwarding(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isAdminOrPengurus = user?.role === 'admin' || user?.role === 'pengurus';

  // Calculate statistics dynamically
  const totalAnggotaCount = leaderboard.filter(m => m.role === 'anggota' && m.status === 'Active').length;
  const totalPengurusCount = leaderboard.filter(m => m.role === 'pengurus').length;
  const activeEventsCount = events.filter(e => e.date >= todayStr).length;
  const completedEventsCount = events.filter(e => e.date < todayStr).length;
  const pendingRegistrationsCount = leaderboard.filter(m => m.status === 'Pending').length;
  const attendanceRate = stats.eventAttendanceRate || 85;

  const userEventsAttendedCount = events.filter(e => e.userAttended).length;
  const activeUserPoints = user?.points || 0;
  const certificatesCount = 1 + userEventsAttendedCount;
  const upcomingEventsCount = events.filter(e => e.date >= todayStr).length;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Hero Bento Statistics Columns */}
      {isAdminOrPengurus ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* 1. Total Anggota */}
          <div id="stat-card-total-anggota" className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full blur-xl pointer-events-none"></div>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">TOTAL ANGGOTA</p>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-2xl font-black text-[#0047AB] font-mono tracking-tight">{totalAnggotaCount}</span>
              <span className="text-[10px] text-slate-400 font-medium">Aktif</span>
            </div>
            <p className="text-[9px] text-slate-400 mt-1">Daftar Anggota Sah</p>
          </div>

          {/* 2. Total Pengurus */}
          <div id="stat-card-total-pengurus" className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-550/5 rounded-full blur-xl pointer-events-none"></div>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">TOTAL PENGURUS</p>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-2xl font-black text-[#D4AF37] font-mono tracking-tight">{totalPengurusCount}</span>
              <span className="text-[10px] text-slate-400 font-medium font-semibold">Cabang</span>
            </div>
            <p className="text-[9px] text-slate-400 mt-1">Pengurus Harian</p>
          </div>

          {/* 3. Event Aktif */}
          <div id="stat-card-event-aktif" className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none"></div>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">EVENT AKTIF</p>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-2xl font-black text-emerald-600 font-mono tracking-tight">{activeEventsCount}</span>
              <span className="text-[10px] text-slate-400 font-medium">Agenda</span>
            </div>
            <p className="text-[9px] text-slate-400 mt-1">Hari Mendatang / Live</p>
          </div>

          {/* 4. Event Selesai */}
          <div id="stat-card-event-selesai" className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">EVENT SELESAI</p>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-2xl font-black text-purple-600 font-mono tracking-tight">{completedEventsCount}</span>
              <span className="text-[10px] text-slate-400 font-medium">Aksi</span>
            </div>
            <p className="text-[9px] text-slate-400 mt-1">Arsip Terlaksana</p>
          </div>

          {/* 5. Pendaftaran Pending */}
          <div id="stat-card-pendaftaran-pending" className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">PENDAFTARAN PENDING</p>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-2xl font-black text-indigo-600 font-mono tracking-tight">{pendingRegistrationsCount}</span>
              <span className="text-[10px] text-slate-400 font-medium font-bold">Butuh Approve</span>
            </div>
            <p className="text-[9px] text-slate-400 mt-1">Anggota Menanti Validasi</p>
          </div>

          {/* 6. Kehadiran Kegiatan */}
          <div id="stat-card-kehadiran" className="bg-white border border-slate-200 rounded-2xl p-4 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 rounded-full blur-xl pointer-events-none"></div>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase font-black">KEHADIRAN KEGIATAN</p>
            <div className="flex items-baseline space-x-1.5 mt-2">
              <span className="text-2xl font-black text-cyan-600 font-mono tracking-tight">{attendanceRate}%</span>
              <span className="text-[10px] text-slate-400 font-medium">Kehadiran</span>
            </div>
            <p className="text-[9px] text-slate-400 mt-1">Rasio Scan Absensi</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Event yang Diikuti */}
          <div id="stat-card-user-events" className="bg-white border border-[#0047AB]/10 rounded-2xl p-5 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-20 h-20 bg-[#0047AB]/5 rounded-full blur-2xl pointer-events-none"></div>
            <p className="text-[10px] font-mono tracking-widest text-[#a0aec0] uppercase font-black text-slate-500">EVENT YANG DIIKUTI</p>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-black text-[#0047AB] font-mono tracking-tight">{userEventsAttendedCount}</span>
              <span className="text-xs text-slate-500 font-medium">Kegiatan</span>
            </div>
            <p className="text-[10px] text-slate-405 mt-2.5">Absensi Terverifikasi QR</p>
          </div>

          {/* 2. Poin Keaktifan */}
          <div id="stat-card-user-points" className="bg-white border border-[#D4AF37]/10 rounded-2xl p-5 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-20 h-20 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none"></div>
            <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-black">POIN KEAKTIFAN</p>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-black text-[#D4AF37] font-mono tracking-tight">{activeUserPoints}</span>
              <span className="text-xs text-slate-500 font-bold">★ Pts</span>
            </div>
            <p className="text-[10px] text-slate-405 mt-2.5">Akumulasi Kredit Prestasi</p>
          </div>

          {/* 3. Sertifikat Dimiliki */}
          <div id="stat-card-user-certificates" className="bg-white border border-emerald-100 rounded-2xl p-5 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
            <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-black">SERTIFIKAT DIMILIKI</p>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-black text-emerald-600 font-mono tracking-tight">{certificatesCount}</span>
              <span className="text-xs text-slate-500 font-medium">Sertifikat</span>
            </div>
            <p className="text-[10px] text-slate-405 mt-2.5">Digital PDF Terbitan BI</p>
          </div>

          {/* 4. Event Mendatang */}
          <div id="stat-card-user-upcoming" className="bg-white border border-purple-100 rounded-2xl p-5 relative overflow-hidden shadow-sm hover:shadow-md transition-all">
            <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
            <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-black">EVENT MENDATANG</p>
            <div className="flex items-baseline space-x-2 mt-2">
              <span className="text-3xl font-black text-purple-600 font-mono tracking-tight">{upcomingEventsCount}</span>
              <span className="text-xs text-slate-500 font-medium">Agenda</span>
            </div>
            <p className="text-[10px] text-slate-405 mt-2.5">Sosialisasi CBP & QRIS Baru</p>
          </div>
        </div>
      )}

      {/* Main Charts & Rankings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Donut Layout : Programs Status */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:col-span-1 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800">Status Program Kerja</h3>
          <p className="text-xs text-slate-500 mb-5">Distribusi realisasi program kerja taktis</p>
          
          {/* Custom Interactive SVG Circle Pie */}
          <div className="flex flex-col items-center justify-center my-4">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" className="stroke-slate-100 fill-none" strokeWidth="8" />
                {/* Simulated Segment Completed (50% arc index) */}
                <circle cx="50" cy="50" r="40" className="stroke-emerald-500 fill-none" strokeWidth="10" strokeDasharray="251" strokeDashoffset="125" />
                {/* Simulated Segment Ongoing (30% arc index) */}
                <circle cx="50" cy="50" r="40" className="stroke-[#D4AF37] fill-none" strokeWidth="10" strokeDasharray="251" strokeDashoffset="200" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-xl font-black text-slate-800">{programs.length}</span>
                <span className="text-[9px] text-slate-500 font-mono uppercase font-black font-semibold">PROKER</span>
              </div>
            </div>

            {/* Custom Legends list */}
            <div className="w-full grid grid-cols-3 gap-2 mt-6">
              <div className="text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <div className="text-xs text-slate-700 font-mono mt-1 font-bold">50%</div>
                <div className="text-[9px] text-[#0047AB] font-semibold uppercase font-sans">Selesai</div>
              </div>
              <div className="text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#D4AF37]"></span>
                <div className="text-xs text-slate-700 font-mono mt-1 font-bold">30%</div>
                <div className="text-[9px] text-[#0047AB] font-semibold uppercase font-sans font-medium">Proses</div>
              </div>
              <div className="text-center">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                <div className="text-xs text-slate-700 font-mono mt-1 font-bold">20%</div>
                <div className="text-[9px] text-[#0047AB] font-semibold uppercase font-sans font-medium">Rencana</div>
              </div>
            </div>
          </div>
        </div>

        {/* SVG Bar Chart Layout : Program Distribution by division */}
        <div id="stat-chart-proker" className="bg-white border border-slate-200 rounded-2xl p-6 lg:col-span-2 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800">Program Kerja per Divisi</h3>
          <p className="text-xs text-slate-500 mb-6">Visualisasi kuantitas penyusunan program sosial tahun aktif</p>

          <div className="space-y-4">
            {Object.entries(stats.divisionParticipation).map(([division, count]) => {
              const percentages = Math.min(100, Math.round((count / (programs.length || 1)) * 100));
              return (
                <div key={division}>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-semibold text-slate-700">{division}</span>
                    <span className="font-mono text-slate-500">{count} Program Kerja ({percentages}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3.5 border border-slate-200">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${getDivisionColor(division)}`} 
                      style={{ width: `${percentages}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Role Exclusive Control section and Podiums */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Podiums: Top Rankings leaderboard */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800">Podium Keaktifan GenBI</h3>
          <p className="text-xs text-slate-500 mb-5">Peringkat 3 duta beasiswa peraih skor tertinggi</p>

          <div className="space-y-3.5">
            {leaderboard.slice(0, 3).map((u, idx) => {
              const medals = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
              const podiumGrads = idx === 0 ? 'border-[#D4AF37]/35 bg-[#D4AF37]/5' : 'border-slate-250 bg-slate-50/50';
              return (
                <div key={u.id} className={`flex items-center justify-between p-3.5 border rounded-xl ${podiumGrads}`}>
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <span className="text-xl font-bold font-mono">{medals}</span>
                    <img 
                      src={u.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=neutral'} 
                      alt={u.name} 
                      className="w-10 h-10 rounded-full border border-slate-200 bg-slate-100 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{u.name}</h4>
                      <p className="text-[10px] text-slate-500 truncate font-mono">{u.university}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-black text-[#0047AB] font-mono">★ {u.points}</div>
                    <div className="text-[9px] text-[#0047AB] font-semibold uppercase">{u.generation}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Administrator point awarder tool */}
        <div id="admin-points-allocator" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-slate-800">Manajemen Atribusi Poin</h3>
            <span className="inline-flex items-center rounded-md bg-[#0047AB]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#0047AB] ring-1 ring-inset ring-[#0047AB]/20">
              BOARD
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-5">Atribusikan perolehan poin atau penalti kegiatan mandiri anggota</p>

          {/* Validation layer checks */}
          {user && (user.role === 'admin' || user.role === 'pengurus') ? (
            <form onSubmit={handleAwardPoints} className="space-y-3.5">
              
              {awardSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-250 text-xs text-emerald-800 font-semibold">
                  {awardSuccess}
                </div>
              )}
              {awardError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-250 text-xs text-rose-800 font-semibold">
                  {awardError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Anggota Penerima</label>
                  <select
                    id="award-user-select"
                    value={awardUser}
                    onChange={(e) => setAwardUser(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-[#0047AB] focus:border-[#0047AB] transition-all font-semibold"
                  >
                    <option value="">-- Pilih Anggota --</option>
                    {leaderboard.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.points} Pts)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tipe Mutasi</label>
                  <select
                    id="award-type-select"
                    value={awardType}
                    onChange={(e) => setAwardType(e.target.value as any)}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-[#0047AB] focus:border-[#0047AB] transition-all font-semibold"
                  >
                    <option value="earn">Penghargaan (Earn +)</option>
                    <option value="redeem">Penukaran Merchant (Redeem -)</option>
                    <option value="penalty">Penalti Pelanggaran (Penalty -)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Jumlah Poin</label>
                  <input
                    id="award-points-input"
                    type="number"
                    min="1"
                    max="1000"
                    value={awardPoints}
                    onChange={(e) => setAwardPoints(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#0047AB] focus:border-[#0047AB] transition-all"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Deskripsi Aktivitas</label>
                  <input
                    id="award-reason-input"
                    type="text"
                    required
                    placeholder="Contoh: Menjadi MC Sosialisasi CBP"
                    value={awardReason}
                    onChange={(e) => setAwardReason(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-850 text-xs focus:outline-none focus:ring-1 focus:ring-[#0047AB] focus:border-[#0047AB] transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button
                id="btn-submit-award"
                type="submit"
                disabled={isAwarding || !awardUser}
                className="w-full py-2.5 bg-[#0047AB] hover:bg-[#003c91] text-white text-xs font-bold rounded-lg shadow-md transition-all cursor-pointer flex justify-center items-center space-x-1.5 disabled:opacity-40"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{isAwarding ? 'Memproses...' : 'Daftarkan Transaksi'}</span>
              </button>

            </form>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center space-x-3 text-slate-500 text-xs shadow-sm">
              <ShieldCheck className="w-5 h-5 text-slate-400" />
              <span>Akses terkunci. Hanya Pengurus Utama atau Admin Beasiswa yang memiliki otoritas pemberian poin manual.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
