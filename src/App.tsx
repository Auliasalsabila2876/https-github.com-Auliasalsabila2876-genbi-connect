/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building, 
  PlusCircle, 
  Trash2, 
  CalendarDays, 
  Award, 
  Clock, 
  MapPin, 
  Megaphone, 
  FolderOpen, 
  Search, 
  Send, 
  CheckCircle, 
  Users, 
  Download, 
  Image as ImageIcon,
  BookOpen, 
  Ticket,
  ChevronRight,
  MessageSquare,
  Sparkles,
  Zap,
  Check,
  Briefcase,
  ShieldAlert,
  LogOut,
  FileText
} from 'lucide-react';

import Sidebar from './components/Sidebar';
import LoginModal from './components/LoginModal';
import StatsDashboard from './components/StatsDashboard';
import AIAssistant from './components/AIAssistant';
import EventScanner from './components/EventScanner';
import CertificateGenerator from './components/CertificateGenerator';
import { 
  User, 
  WorkProgram, 
  Event, 
  Announcement, 
  ForumPost, 
  BankMaterial, 
  GalleryItem, 
  OrganizationStats 
} from './types';

export default function App() {
  // Authentication states
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [apiIsLoading, setApiIsLoading] = useState(false);

  // Layout navigation
  const [activeTab, setActiveTab] = useState('dashboard');

  // Business state archives
  const [stats, setStats] = useState<OrganizationStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [programs, setPrograms] = useState<WorkProgram[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [materials, setMaterials] = useState<BankMaterial[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  // Search and Input filters
  const [materialCategory, setMaterialCategory] = useState('all');
  const [programDivision, setProgramDivision] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Form inputs for new creations (Admin/Pengurus)
  const [newAnnCategory, setNewAnnCategory] = useState<'info' | 'important' | 'beasiswa' | 'bi'>('info');
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');

  const [newProgTitle, setNewProgTitle] = useState('');
  const [newProgDesc, setNewProgDesc] = useState('');
  const [newProgDivision, setNewProgDivision] = useState('Pendidikan');
  const [newProgReward, setNewProgReward] = useState('100');
  const [newProgTarget, setNewProgTarget] = useState('30');
  const [newProgBudget, setNewProgBudget] = useState('');
  const [newProgHead, setNewProgHead] = useState('');

  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [newEventLocation, setNewEventLocation] = useState('');
  const [newEventPoints, setNewEventPoints] = useState('80');
  const [newEventQrToken, setNewEventQrToken] = useState('');

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newReplyText, setNewReplyText] = useState<{ [postId: string]: string }>({});

  const [newMatTitle, setNewMatTitle] = useState('');
  const [newMatDesc, setNewMatDesc] = useState('');
  const [newMatCategory, setNewMatCategory] = useState<'materi_bi' | 'leadership' | 'skill_training' | 'laporan'>('materi_bi');
  const [newMatSize, setNewMatSize] = useState('1.5 MB');

  const [newGalTitle, setNewGalTitle] = useState('');
  const [newGalDesc, setNewGalDesc] = useState('');
  const [newGalUrl, setNewGalUrl] = useState('');

  // Auto session validation hydration on launch
  useEffect(() => {
    const savedToken = localStorage.getItem('genbi_token');
    if (savedToken) {
      setToken(savedToken);
      fetchSessionUser(savedToken);
    } else {
      setIsAuthLoading(false);
    }
  }, []);

  // Sync data whenever token changes
  useEffect(() => {
    if (token) {
      loadAllCorporateData();
    }
  }, [token]);

  const fetchSessionUser = async (authToken: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        handleLogout();
      }
    } catch {
      handleLogout();
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLoginSuccess = (loggedInUser: User, sessionToken: string) => {
    localStorage.setItem('genbi_token', sessionToken);
    setToken(sessionToken);
    setUser(loggedInUser);
    setIsAuthLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('genbi_token');
    setToken(null);
    setUser(null);
    setIsAuthLoading(false);
  };

  const loadAllCorporateData = async () => {
    if (!token) return;
    setApiIsLoading(true);
    const headers = { 'Authorization': `Bearer ${token}` };

    try {
      const [
        resStats,
        resMembers,
        resPrograms,
        resEvents,
        resAnnouncements,
        resPosts,
        resMaterials,
        resGallery
      ] = await Promise.all([
        fetch('/api/stats', { headers }),
        fetch('/api/members', { headers }),
        fetch('/api/programs', { headers }),
        fetch('/api/events', { headers }),
        fetch('/api/announcements', { headers }),
        fetch('/api/forum', { headers }),
        fetch('/api/materials', { headers }),
        fetch('/api/gallery', { headers })
      ]);

      if (resStats.ok) setStats(await resStats.json());
      if (resMembers.ok) setLeaderboard(await resMembers.json());
      if (resPrograms.ok) setPrograms(await resPrograms.json());
      if (resEvents.ok) setEvents(await resEvents.json());
      if (resAnnouncements.ok) setAnnouncements(await resAnnouncements.json());
      if (resPosts.ok) setPosts(await resPosts.json());
      if (resMaterials.ok) setMaterials(await resMaterials.json());
      if (resGallery.ok) setGallery(await resGallery.json());
    } catch (e) {
      console.error('Error fetching dashboard records:', e);
    } finally {
      setApiIsLoading(false);
    }
  };

  // Actions creators
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newAnnTitle,
          content: newAnnContent,
          category: newAnnCategory
        })
      });

      if (res.ok) {
        setNewAnnTitle('');
        setNewAnnContent('');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/programs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newProgTitle,
          description: newProgDesc,
          division: newProgDivision,
          pointsReward: Number(newProgReward),
          targetParticipants: Number(newProgTarget),
          budget: newProgBudget,
          headOfProgram: newProgHead
        })
      });

      if (res.ok) {
        setNewProgTitle('');
        setNewProgDesc('');
        setNewProgBudget('');
        setNewProgHead('');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateProgramStatus = async (id: string, status: 'planning' | 'ongoing' | 'completed') => {
    try {
      const res = await fetch(`/api/programs/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm('Hapus program kerja ini dari draf aktif?')) return;
    try {
      const res = await fetch(`/api/programs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) loadAllCorporateData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newEventTitle,
          description: newEventDesc,
          date: newEventDate,
          time: newEventTime,
          location: newEventLocation,
          pointsReward: Number(newEventPoints),
          qrCodeUid: newEventQrToken
        })
      });

      if (res.ok) {
        setNewEventTitle('');
        setNewEventDesc('');
        setNewEventDate('');
        setNewEventTime('');
        setNewEventLocation('');
        setNewEventQrToken('');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Hapus agenda kegiatan ini secara permanen?')) return;
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) loadAllCorporateData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleRegisterEvent = async (id: string) => {
    try {
      const res = await fetch(`/api/events/${id}/register`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Sukses melakukan pendaftaran delegasi keaktifan!');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/forum', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newPostTitle,
          content: newPostContent
        })
      });

      if (res.ok) {
        setNewPostTitle('');
        setNewPostContent('');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateReply = async (postId: string) => {
    const text = newReplyText[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch(`/api/forum/${postId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: text })
      });

      if (res.ok) {
        setNewReplyText(prev => ({ ...prev, [postId]: '' }));
        
        // Refresh local points immediately
        if (user) {
          setUser(prev => prev ? { ...prev, points: prev.points + 5 } : null);
        }
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newMatTitle,
          description: newMatDesc,
          category: newMatCategory,
          fileSize: newMatSize
        })
      });

      if (res.ok) {
        setNewMatTitle('');
        setNewMatDesc('');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDownloadMaterial = async (id: string, fileName: string) => {
    try {
      await fetch(`/api/materials/${id}/download`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Simulate real download by invoking immediate helper link alerts
      alert(`Berhasil memulai pengunduhan dokumen: ${fileName}`);
      loadAllCorporateData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newGalTitle,
          description: newGalDesc,
          imageUrl: newGalUrl || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800'
        })
      });

      if (res.ok) {
        setNewGalTitle('');
        setNewGalDesc('');
        setNewGalUrl('');
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateMemberRole = async (id: string, role: string) => {
    try {
      const res = await fetch(`/api/members/${id}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role })
      });

      if (res.ok) {
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateMemberStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/members/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        loadAllCorporateData();
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Filtration selectors
  const filteredMaterials = queryMatchFilter<BankMaterial>(materials.filter(m => materialCategory === 'all' || m.category === materialCategory), 'title', 'description');
  const filteredPrograms = queryMatchFilter<WorkProgram>(programs.filter(p => programDivision === 'all' || p.division === programDivision), 'title', 'description');
  const filteredMembers = queryMatchFilter<User>(leaderboard, 'name', 'university', 'major');

  function queryMatchFilter<T>(arr: T[], ...keys: (keyof T)[]): T[] {
    if (!searchQuery) return arr;
    const lower = searchQuery.toLowerCase();
    return arr.filter(item => {
      return keys.some(k => {
        const val = item[k];
        return typeof val === 'string' && val.toLowerCase().includes(lower);
      });
    });
  }

  // Loading Splash Screen
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center">
        <Building className="w-12 h-12 text-[#0047AB] animate-bounce" />
        <p className="text-slate-500 text-xs font-mono tracking-widest mt-4">MENGHIDRASI SESI AKUN...</p>
      </div>
    );
  }

  if (!user || !token) {
    return (
      <LoginModal 
        onLoginSuccess={handleLoginSuccess}
        isLoading={apiIsLoading}
        setIsLoading={setApiIsLoading}
      />
    );
  }

  if (user && (user.status === 'Pending' || user.status === 'Rejected')) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-6 bg-radial-gradient from-blue-500/10 via-slate-100 to-slate-100 font-sans">
        <div className="bg-white border border-slate-200 rounded-3xl shadow-xl p-8 max-w-md w-full text-center relative overflow-hidden animate-fade-in">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#0047AB]/5 rounded-full blur-3xl pointer-events-none"></div>

          {user.status === 'Pending' ? (
            <>
              <div className="inline-flex p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl text-amber-500 mb-5">
                <Clock className="w-10 h-10 animate-pulse" />
              </div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none mb-3">Pendaftaran Menunggu Persetujuan</h2>
              <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-6">
                Terima kasih telah bergabung di <span className="text-[#0047AB] font-bold">GenBI Connect</span>!<br />
                Akun Anggota baru Anda (<span className="font-mono text-slate-600">{user.email}</span>) saat ini berstatus <span className="text-amber-500 font-black">PENDING</span> dan sedang menanti validasi dan persetujuan oleh Admin Beasiswa Bank Indonesia.
              </p>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 text-[11px] leading-relaxed mb-6 text-left space-y-2">
                <p className="font-bold text-slate-600">Langkah Berikutnya:</p>
                <p>&bull; Hubungi Pengurus Cabang atau Admin untuk konfirmasi data diri Anda.</p>
                <p>&bull; Sesi ini akan disegarkan otomatis ketika disetujui, atau Anda dapat mencoba masuk kembali nanti.</p>
              </div>
            </>
          ) : (
            <>
              <div className="inline-flex p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-500 mb-5">
                <ShieldAlert className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-black text-rose-600 tracking-tight leading-none mb-3">Pendaftaran Akun Ditolak</h2>
              <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-6">
                Mohon maaf. Pendaftaran akun kompetensi beasiswa Anda (<span className="font-mono text-slate-600">{user.email}</span>) telah dinyatakan <span className="text-red-500 font-extrabold uppercase mb-0.5">DITOLAK</span> oleh Administrator Beasiswa.
              </p>
              <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl text-slate-500 text-[11px] leading-relaxed mb-6 text-left">
                <span className="font-bold text-rose-800">Saran Tindakan:</span><br />
                Silakan koordinasikan dengan Admin Beasiswa BI setempat untuk memastikan nomor telepon, email, atau data angkatan Anda telah valid sebelum mencoba mendaftarkan ulang diri Anda.
              </div>
            </>
          )}

          <button
            onClick={handleLogout}
            className="w-full py-2.5 bg-[#0047AB] hover:bg-[#003c91] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex justify-center items-center space-x-1.5"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 flex">
      
      {/* 1. SIDEBAR NAVIGATION RAIL */}
      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
      />

      {/* 2. MAIN ACTIVE WINDOW LAYOUT */}
      <main id="main-frame" className="flex-1 md:ml-60 min-h-screen p-6 md:p-8 space-y-6 overflow-x-hidden">
        
        {/* Global Loading Top Banner */}
        {apiIsLoading && (
          <div className="fixed top-0 right-0 z-50 p-3 m-4 rounded bg-[#0047AB] text-white text-xs font-mono font-bold flex items-center space-x-2 shadow-lg animate-pulse">
            <span className="inline-block w-2.5 h-2.5 bg-white rounded-full animate-ping"></span>
            <span>Sinkronisasi Relasional...</span>
          </div>
        )}

        {/* Dynamic Inner Tab Router */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 max-w-5.5xl mx-auto">
            <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-[#0047AB] leading-none">Selamat Datang, {user.name}!</h2>
                <p className="text-xs text-slate-500 mt-1.5">Berikut adalah laporan perolehan poin dan keaktifan organisasi GenBI Cabang Anda.</p>
              </div>
              <div className="px-3.5 py-1.5 bg-[#0047AB]/10 border border-[#0047AB]/20 text-[#0047AB] text-xs font-bold rounded-lg shrink-0 flex items-center space-x-1.5">
                <Zap className="w-4 h-4 text-[#D4AF37]" />
                <span>Rasio CBP Aktif: 94%</span>
              </div>
            </div>

            {/* Render Bento-grids graphs */}
            <StatsDashboard 
              stats={stats} 
              user={user} 
              leaderboard={leaderboard} 
              events={events}
              programs={programs}
              token={token} 
              onRefresh={loadAllCorporateData} 
            />
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100">
                <Megaphone className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                Pengumuman Organisasi
              </h2>
              <p className="text-xs text-slate-500 mt-1">Pemberitahuan terkini seputar beasiswa, rilis administrasi berkas, dan info penting dari Bank Indonesia.</p>
            </div>

            {/* Creation tool for admins and pengurus */}
            {(user.role === 'admin' || user.role === 'pengurus') && (
              <div id="form-announcement-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center">
                  <PlusCircle className="w-4 h-4 mr-1.5" /> Post Pengumuman Baru
                </h3>
                <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Pengumpulan Surat Pernyataan Angkatan 12"
                        value={newAnnTitle}
                        onChange={(e) => setNewAnnTitle(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <select
                        value={newAnnCategory}
                        onChange={(e) => setNewAnnCategory(e.target.value as any)}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                      >
                        <option value="info">General Info</option>
                        <option value="important">Urgent Notice</option>
                        <option value="beasiswa">Scholarship Status</option>
                        <option value="bi">Bank Indonesia</option>
                      </select>
                    </div>
                  </div>
                  <textarea
                    required
                    rows={2.5}
                    placeholder="Tuliskan detail pengumuman dan instruksi tindak lanjut di sini..."
                    value={newAnnContent}
                    onChange={(e) => setNewAnnContent(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none placeholder:text-slate-700"
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer">
                    Terbitkan Pengumuman
                  </button>
                </form>
              </div>
            )}

            {/* Bulletins boards */}
            <div className="space-y-4">
              {announcements.map((ann) => {
                const colors = 
                  ann.category === 'important' ? 'border-rose-500/20 bg-rose-500/5' : 
                  ann.category === 'beasiswa' ? 'border-amber-500/20 bg-amber-550/5' :
                  ann.category === 'bi' ? 'border-blue-500/20 bg-blue-500/5' : 'border-slate-800 bg-slate-900/60';
                
                const labels = 
                  ann.category === 'important' ? 'PENTING' : 
                  ann.category === 'beasiswa' ? 'BEASISWA' :
                  ann.category === 'bi' ? 'BANK INDONESIA' : 'UMUM';

                return (
                  <div key={ann.id} className={`p-5 rounded-xl border relative overflow-hidden ${colors}`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded bg-slate-950 text-amber-500">
                        {labels}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(ann.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-205">{ann.title}</h3>
                    <p className="text-xs text-slate-300 mt-2.5 leading-relaxed whitespace-pre-wrap">{ann.content}</p>
                    <div className="text-[10px] text-slate-500 mt-4 italic">Diterbitkan oleh: {ann.created_by}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center text-slate-100">
                  <CalendarDays className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                  Kegiatan Organisasi & Absensi Live
                </h2>
                <p className="text-xs text-slate-500 mt-1">Daftar agenda resmi kemitraan dan alat validasi kehadiran QR Code.</p>
              </div>
            </div>

            {/* QR Scan panel card */}
            <div className="border border-slate-800 bg-slate-950/40 rounded-2xl p-5">
              <EventScanner 
                token={token} 
                events={events} 
                onScanSuccess={loadAllCorporateData} 
              />
            </div>

            {/* Event creator */}
            {(user.role === 'admin' || user.role === 'pengurus') && (
              <div id="form-event-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center">
                  <PlusCircle className="w-4 h-4 mr-1.5" /> Daftarkan Agenda Baru (Admin/Pengurus)
                </h3>
                <form onSubmit={handleCreateEvent} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Nama Kegiatan (contoh: Bakti Sosial GenBI Peduli)"
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Lokasi Kegiatan (contoh: Ruang Rapat KPw BI)"
                      value={newEventLocation}
                      onChange={(e) => setNewEventLocation(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <input
                      type="date"
                      required
                      value={newEventDate}
                      onChange={(e) => setNewEventDate(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Waktu (contoh: 08:00 - Selesai)"
                      value={newEventTime}
                      onChange={(e) => setNewEventTime(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="number"
                      required
                      placeholder="Reward Poin Keaktifan"
                      value={newEventPoints}
                      onChange={(e) => setNewEventPoints(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="text"
                      placeholder="Token Absesnsi (contoh: ldk-2026)"
                      value={newEventQrToken}
                      onChange={(e) => setNewEventQrToken(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <textarea
                    required
                    placeholder="Rincian deskripsi agenda dan instruksi perwakilan..."
                    value={newEventDesc}
                    onChange={(e) => setNewEventDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer">
                    Publikasikan Agenda
                  </button>
                </form>
              </div>
            )}

            {/* Active meetings directories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((ev: any) => (
                <div key={ev.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700/60 transition-all relative">
                  
                  {user.role === 'admin' && (
                    <button
                      onClick={() => handleDeleteEvent(ev.id)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 p-1.5 transition-all rounded hover:bg-slate-950"
                      title="Hapus Event"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <div>
                    <div className="flex items-center space-x-2.5 mb-3">
                      <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-400 border border-amber-500/20">
                        ★ {ev.pointsReward} PTS REWARD
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-100 tracking-tight leading-snug">{ev.title}</h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">{ev.description}</p>
                    
                    <div className="mt-4 space-y-1.5 text-xs text-slate-400 font-medium">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 text-slate-500 mr-2" />
                        <span>{ev.date} &bull; {ev.time}</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-slate-500 mr-2" />
                        <span className="truncate max-w-sm">{ev.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">
                      ID ABSENSI: <span className="text-slate-350 bg-slate-970 px-1 py-0.5 rounded text-xs font-bold">{ev.qrCodeUid}</span>
                    </span>
                    
                    {ev.userAttended ? (
                      <span className="text-xs font-bold text-emerald-400 flex items-center">
                        <Check className="w-4.5 h-4.5 mr-1" />
                        Telah Hadir
                      </span>
                    ) : ev.userRegistered ? (
                      <span className="text-xs text-amber-500 font-semibold border border-amber-500/20 px-2.5 py-1 rounded bg-amber-550/5">
                        Terdaftar Delegate
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRegisterEvent(ev.id)}
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all cursor-pointer"
                      >
                        Ikut Serta
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'programs' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center text-slate-100">
                  <Briefcase className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                  Program Kerja Kepengurusan (Proker)
                </h2>
                <p className="text-xs text-slate-505 mt-1">Daftar implementasi program kemasyarakatan berkelanjutan.</p>
              </div>
              <div className="flex space-x-2">
                {['all', 'Pendidikan', 'Kewirausahaan', 'Sosial Lingkungan', 'Media'].map((div) => (
                  <button
                    key={div}
                    onClick={() => setProgramDivision(div)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      programDivision === div 
                        ? 'bg-amber-500 text-slate-950 border-transparent font-bold' 
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-100'
                    }`}
                  >
                    {div === 'all' ? 'Semua Divisi' : div}
                  </button>
                ))}
              </div>
            </div>

            {/* Proker creator (admin/pengurus) */}
            {(user.role === 'admin' || user.role === 'pengurus') && (
              <div id="form-program-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center">
                  <PlusCircle className="w-4 h-4 mr-1.5" /> Draf Program Kerja Baru
                </h3>
                <form onSubmit={handleCreateProgram} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Nama Program (contoh: Inkubator Kopi Mandiri)"
                      value={newProgTitle}
                      onChange={(e) => setNewProgTitle(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newProgDivision}
                        onChange={(e) => setNewProgDivision(e.target.value)}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="Pendidikan">Divisi Pendidikan</option>
                        <option value="Kewirausahaan">Divisi Kewirausahaan</option>
                        <option value="Sosial Lingkungan">Sosial Lingkungan</option>
                        <option value="Media">Media Internal</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Penanggung Jawab"
                        value={newProgHead}
                        onChange={(e) => setNewProgHead(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="number"
                      placeholder="Ekspektasi Reward Poin"
                      value={newProgReward}
                      onChange={(e) => setNewProgReward(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="number"
                      placeholder="Target Peserta"
                      value={newProgTarget}
                      onChange={(e) => setNewProgTarget(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="text"
                      placeholder="Anggaran (contoh: Rp 1.500.000)"
                      value={newProgBudget}
                      onChange={(e) => setNewProgBudget(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <textarea
                    required
                    placeholder="Penjelasan deskripsi komprehensif proker..."
                    value={newProgDesc}
                    onChange={(e) => setNewProgDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer">
                    Draf Program
                  </button>
                </form>
              </div>
            )}

            {/* List active prokers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredPrograms.map((prog) => (
                <div key={prog.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-750 transition-all relative">
                  
                  {user.role === 'admin' && (
                    <button
                      onClick={() => handleDeleteProgram(prog.id)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 p-1.5 transition-all rounded hover:bg-slate-950"
                      title="Hapus Proker"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[9.5px] font-mono tracking-widest font-black uppercase text-amber-500">
                        {prog.division}
                      </span>
                      <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                        prog.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        prog.status === 'ongoing' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {prog.status === 'completed' ? 'Selesai' :
                         prog.status === 'ongoing' ? 'Sedang Berjalan' : 'Rencana'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-100 tracking-tight leading-snug">{prog.title}</h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{prog.description}</p>
                    
                    <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-850 text-[11px] text-slate-400 font-mono">
                      <div>
                        <span className="text-[9px] block text-slate-500 leading-none">REWARD PARAF</span>
                        <span className="font-bold text-slate-200 mt-1 block">★ {prog.pointsReward} Pts</span>
                      </div>
                      <div>
                        <span className="text-[9px] block text-slate-500 leading-none">PIN PIC</span>
                        <span className="font-semibold text-slate-200 mt-1 block truncate" title={prog.headOfProgram || 'Belum ditentukan'}>
                          {prog.headOfProgram || 'Panitia'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status switches for admins/pengurus */}
                  {(user.role === 'admin' || user.role === 'pengurus') && (
                    <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500">Status kontrol:</span>
                      <div className="flex space-x-1">
                        <button
                          onClick={() => handleUpdateProgramStatus(prog.id, 'ongoing')}
                          className="px-2 py-0.5 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-[10px] font-bold cursor-pointer"
                        >
                          Jalankan
                        </button>
                        <button
                          onClick={() => handleUpdateProgramStatus(prog.id, 'completed')}
                          className="px-2 py-0.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold cursor-pointer"
                        >
                          Selesai
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'materials' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center text-slate-100">
                  <BookOpen className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                  Bank Materi & Dokumentasi Kebijakan BI
                </h2>
                <p className="text-xs text-slate-500 mt-1">Satu pintu arsip digital, regulasi beasiswa, slide literasi CBP, dan SOP kepengurusan.</p>
              </div>
              <div className="flex space-x-2">
                {[
                  { id: 'all', label: 'Semua Kategori' },
                  { id: 'materi_bi', label: 'Kebijakan BI & CBP' },
                  { id: 'leadership', label: 'Modul Leadership' },
                  { id: 'skill_training', label: 'Pelatihan Keaktifan' },
                  { id: 'laporan', label: 'Template Laporan' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setMaterialCategory(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      materialCategory === item.id 
                        ? 'bg-amber-500 text-slate-955 border-transparent font-bold' 
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload form for admin and pengurus */}
            {(user.role === 'admin' || user.role === 'pengurus') && (
              <div id="form-material-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center">
                  <PlusCircle className="w-4 h-4 mr-1.5" /> Registrasi Arsip Berkas Baru
                </h3>
                <form onSubmit={handleCreateMaterial} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Nama Materi / SOP (contoh: Panduan Pelaporan Keberlanjutan 2026)"
                        value={newMatTitle}
                        onChange={(e) => setNewMatTitle(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                    <div>
                      <select
                        value={newMatCategory}
                        onChange={(e) => setNewMatCategory(e.target.value as any)}
                        className="w-full px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-350 text-xs focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="materi_bi">Edukasi BI & CBP Rupiah</option>
                        <option value="leadership">Kepemimpinan / Pemuda</option>
                        <option value="skill_training">Soft Skills Training</option>
                        <option value="laporan">Laporan Kegiatan / Administrasi</option>
                      </select>
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Penjelasan deskripsi singkat isi dokumen..."
                    value={newMatDesc}
                    onChange={(e) => setNewMatDesc(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer">
                    Mendaftarkan Dokumen Download
                  </button>
                </form>
              </div>
            )}

            {/* Grid of Materials */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMaterials.map((mat) => (
                <div key={mat.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between hover:border-slate-700/60 transition-all">
                  <div className="flex items-start space-x-4 min-w-0">
                    <div className="p-3.5 bg-amber-500/10 text-amber-550 border border-amber-500/20 rounded-xl shrink-0">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[9px] uppercase tracking-wider font-mono font-bold text-amber-500">
                        {mat.category === 'materi_bi' ? 'KEBIJAKAN BI & CBP' :
                         mat.category === 'leadership' ? 'LEADERSHIP MODULE' :
                         mat.category === 'skill_training' ? 'SOFT SKILLS' : 'TEMPLATE / LAPORAN'}
                      </span>
                      <h4 className="text-sm font-bold text-slate-100 truncate mt-1">{mat.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{mat.description}</p>
                      
                      <div className="flex items-center space-x-3 text-[10px] text-slate-500 font-mono mt-2.5">
                        <span>Ukuran: {mat.fileSize}</span>
                        <span>&bull;</span>
                        <span>Diunduh: {mat.downloadCount} kali</span>
                      </div>
                    </div>
                  </div>

                  <button
                    id={`btn-download-materi-${mat.id}`}
                    onClick={() => handleDownloadMaterial(mat.id, mat.title)}
                    className="p-3 bg-slate-950 hover:bg-amber-500 hover:text-slate-950 border border-slate-800 text-slate-350 rounded-xl transition-all shrink-0 cursor-pointer"
                    title="Unduh Berkas"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'forum' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100">
                <MessageSquare className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                Forum Diskusi & Aspirasi GenBI
              </h2>
              <p className="text-xs text-slate-500 mt-1">Wadah berjejaring, bertukar ide pengabdian, tips beasiswa, dan koordinasi antar anggota. Dapatkan +5 Poin keaktifan setiap berkontribusi reply!</p>
            </div>

            {/* Create new thread Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4">Mulai Pembahasan / Topik Baru</h3>
              <form onSubmit={handleCreatePost} className="space-y-3.5">
                <input
                  id="forum-thread-title-input"
                  type="text"
                  required
                  placeholder="Ketikkan Judul Pembahasan (contoh: Tanya tentang Rekomendasi Tempat Cetak Atribut CBP)"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-1000 border border-slate-800 rounded-xl text-slate-100 text-xs focus:ring-1 focus:ring-amber-550 focus:outline-none placeholder:text-slate-700"
                />
                <textarea
                  id="forum-thread-content-input"
                  required
                  rows={2}
                  placeholder="Deskripsikan isu, pertanyaan, atau masukan yang ingin Anda diskusikan secara lengkap..."
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-1000 border border-slate-800 rounded-xl text-slate-100 text-xs focus:ring-1 focus:ring-amber-550 focus:outline-none placeholder:text-slate-700"
                />
                <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer">
                  Mulai Diskusi
                </button>
              </form>
            </div>

            {/* Discussion feed list */}
            <div className="space-y-5">
              {posts.map((post) => (
                <div key={post.id} className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 space-y-4">
                  
                  {/* OP info */}
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold font-mono">
                      {post.userName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{post.userName}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {post.userRole === 'admin' ? 'Super Administrator' : post.userRole === 'pengurus' ? 'Pengurus Harian' : 'Anggota Aktif'} &bull; {new Date(post.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {/* Post details */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 leading-snug">{post.title}</h3>
                    <p className="text-xs text-slate-350 mt-2 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                  </div>

                  {/* Thread Replies List */}
                  {post.replies && post.replies.length > 0 && (
                    <div className="pl-4 border-l border-slate-800 space-y-3 pt-2">
                      {post.replies.map((rep) => (
                        <div key={rep.id} className="bg-slate-950/40 p-3 rounded-xl border border-slate-850/60 text-xs">
                          <div className="flex items-center space-x-2.5 mb-1.5">
                            <span className="font-bold text-slate-300">{rep.userName}</span>
                            <span className="text-[9px] text-slate-500 font-mono uppercase bg-slate-900 px-1 rounded">
                              {rep.userRole}
                            </span>
                          </div>
                          <p className="text-[11.5px] text-slate-300 leading-relaxed">{rep.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Entry box */}
                  <div className="pt-3 border-t border-slate-800/60 flex items-center space-x-2">
                    <input
                      id={`forum-reply-input-${post.id}`}
                      type="text"
                      placeholder="Ikut berkontribusi dalam diskusi ini..."
                      value={newReplyText[post.id] || ''}
                      onChange={(e) => setNewReplyText(prev => ({ ...prev, [post.id]: e.target.value }))}
                      className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder:text-slate-700"
                    />
                    <button
                      id={`btn-reply-${post.id}`}
                      onClick={() => handleCreateReply(post.id)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-amber-500 hover:text-slate-950 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-all shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim</span>
                    </button>
                  </div>

                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100 font-sans">
                <ImageIcon className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                Galeri Aktivitas Mahasiswa GenBI
              </h2>
              <p className="text-xs text-slate-505 mt-1">Dokumentasi fotografi pelaksanaan pengabdian masyarakat, workshop keuangan, dan kegiatan sosial resmi.</p>
            </div>

            {/* Gallery item submit (admin/pengurus) */}
            {(user.role === 'admin' || user.role === 'pengurus') && (
              <div id="form-gallery-card" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md">
                <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4">Tambahkan Dokumentasi Baru</h3>
                <form onSubmit={handleCreateGallery} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Judul Pelaksanaan Kegiatan (contoh: Sosialisasi CBP Bank Indonesia)"
                      value={newGalTitle}
                      onChange={(e) => setNewGalTitle(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                    <input
                      type="text"
                      placeholder="Deskripsi Singkat / Keterangan Foto"
                      value={newGalDesc}
                      onChange={(e) => setNewGalDesc(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <input
                    type="url"
                    placeholder="URL Tautan Foto Gambar Unsplash (pilihan, kosongkan untuk menggunakan gambar andalan otomatis)"
                    value={newGalUrl}
                    onChange={(e) => setNewGalUrl(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                  <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer">
                    Simpan Foto Galeri
                  </button>
                </form>
              </div>
            )}

            {/* Photos Masonry layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {gallery.map((item) => (
                <div key={item.id} className="group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative shadow hover:border-slate-700 transition-all">
                  <div className="h-48 overflow-hidden relative bg-slate-950">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-all duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[9.5px] font-mono text-amber-550 uppercase font-black tracking-wide block">{item.date}</span>
                    <h4 className="text-sm font-bold text-slate-150 leading-tight block truncate" title={item.title}>
                      {item.title}
                    </h4>
                    <p className="text-[11.5px] text-slate-400 leading-relaxed block line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center text-slate-100">
                  <Users className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                  Daftar Anggota & Pengurus Aktif
                </h2>
                <p className="text-xs text-slate-500 mt-1">Struktur resmi koordinator beasiswa Bank Indonesia wilayah cabang terpadu.</p>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  id="members-search-box"
                  type="text"
                  placeholder="Cari nama, universitas, atau prodi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-905 border border-slate-800 rounded-xl text-slate-100 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>
            </div>

            {/* Members Cards Directory Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMembers.map((member) => (
                <div key={member.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start space-x-4">
                  <img 
                    src={member.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=neutral'} 
                    alt={member.name} 
                    className="w-14 h-14 rounded-full border border-slate-800 bg-slate-800 object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold text-slate-100 truncate">{member.name}</h4>
                      <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                        member.role === 'admin' ? 'bg-red-500/10 text-red-400' :
                        member.role === 'pengurus' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'
                      }`}>
                        {member.role}
                      </span>
                      {member.status && member.status !== 'Active' && (
                        <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                          member.status === 'Pending' ? 'bg-indigo-505/15 text-indigo-400 border border-indigo-400/20' : 'bg-rose-505/15 text-rose-400 border border-rose-500/20'
                        }`}>
                          {member.status}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 font-medium mt-1">{member.university}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{member.major || 'Studi Akademik'} &bull; {member.generation}</p>
                    
                    {member.phone && (
                      <p className="text-[11px] text-slate-505 font-mono mt-1.5">No. Telp: {member.phone}</p>
                    )}

                    {/* Admin status approval system for pending registrants */}
                    {user.role === 'admin' && member.status === 'Pending' && (
                      <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-indigo-450 font-mono uppercase">Persetujuan:</span>
                        <div className="flex space-x-2">
                          <button
                            id={`approve-${member.id}`}
                            onClick={() => handleUpdateMemberStatus(member.id, 'Active')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-750 text-white rounded text-[10px] font-bold cursor-pointer transition-all"
                          >
                            Setujui
                          </button>
                          <button
                            id={`reject-${member.id}`}
                            onClick={() => handleUpdateMemberStatus(member.id, 'Rejected')}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-750 text-white rounded text-[10px] font-bold cursor-pointer transition-all"
                          >
                            Tolak
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Admin level control panel (role adjustment) */}
                    {user.role === 'admin' && member.id !== user.id && (
                      <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-mono uppercase">Otorisasi Peran:</span>
                        <select
                          id={`role-select-${member.id}`}
                          value={member.role}
                          onChange={(e) => handleUpdateMemberRole(member.id, e.target.value)}
                          className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[10px] text-slate-300 focus:outline-none"
                        >
                          <option value="anggota">Ubah Jadi Anggota</option>
                          <option value="pengurus">Ubah Jadi Pengurus</option>
                          <option value="admin">Ubah Jadi Admin</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100 font-sans">
                <Award className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                Daftar Peringkat Keaktifan & Sertifikasi Digital
              </h2>
              <p className="text-xs text-slate-500 mt-1">Akumulasi seluruh perolehan poin dari absensi scan QR Code resmi event, posting program kerja, dan keaktifan diskusi komunitas.</p>
            </div>

            {/* Real Certification view panel */}
            <div className="border border-slate-850/65 bg-slate-900/40 p-5 rounded-2xl">
              <CertificateGenerator user={user} />
            </div>

            {/* Board Leaderboard table view */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
              <table id="leaderboard-table" className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 text-[10px] font-mono tracking-widest text-[#a0aec0] uppercase border-b border-slate-800">
                    <th className="py-3.5 px-5">Peringkat</th>
                    <th className="py-3.5 px-4">Nama Anggota</th>
                    <th className="py-3.5 px-4">Universitas</th>
                    <th className="py-3.5 px-4">Angkatan</th>
                    <th className="py-3.5 px-5 text-right">Skor Poin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {leaderboard.map((member, idx) => (
                    <tr key={member.id} className="hover:bg-slate-850/30 transition-all">
                      <td className="py-3.5 px-5 font-mono font-bold text-[#b0c0d0]">
                        {idx === 0 ? '🏆 1' : idx === 1 ? '🌟 2' : idx === 2 ? '⭐ 3' : `# ${idx + 1}`}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-100 flex items-center space-x-2.5">
                        <img 
                          src={member.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=neutral'} 
                          alt={member.name} 
                          className="w-7 h-7 rounded-full border border-slate-800 bg-slate-800"
                          referrerPolicy="no-referrer"
                        />
                        <span className="truncate max-w-[150px]">{member.name}</span>
                      </td>
                      <td className="py-3.5 px-4 text-[#a0aec0]">{member.university || 'Bank Indonesia'}</td>
                      <td className="py-3.5 px-4 font-mono uppercase font-semibold text-slate-400">{member.generation}</td>
                      <td className="py-3.5 px-5 font-mono text-right font-black text-amber-400">★ {member.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'ai-assistant' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100">
                <Sparkles className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0 animate-pulse" />
                AI Assistant Pedoman Pendamping GenBI
              </h2>
              <p className="text-xs text-slate-500 mt-1">Konsultasikan gagasan sosialisasi CBP Rupiah, kebijakan QRIS Bank Indonesia, atau dapatkan draf evaluasi proker organisasi secara instan.</p>
            </div>

            <AIAssistant token={token} />
          </div>
        )}

        {/* STANDALONE ABSENSI QR CODE TAB */}
        {activeTab === 'scanner' && (
          <div className="space-y-6 max-w-2xl mx-auto">
            <div className="border-b border-slate-800 pb-5 text-center">
              <h2 className="text-xl font-bold inline-flex items-center text-slate-100">
                <Building className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0 animate-bounce" />
                Absensi QR Code Organisasi
              </h2>
              <p className="text-xs text-slate-500 mt-1">Gunakan kamera gawai atau masukan Token Kehadiran untuk memverifikasi entri absen.</p>
            </div>

            <div className="border border-slate-800 bg-slate-900/40 rounded-3xl p-6 shadow-xl">
              <EventScanner 
                token={token} 
                events={events} 
                onScanSuccess={loadAllCorporateData} 
              />
            </div>
          </div>
        )}

        {/* DEDICATED DIGITAL CERTIFICATES AND ATTENDANCE HISTORY TAB */}
        {activeTab === 'certificates' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100">
                <Award className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0 animate-pulse" />
                Sertifikat Digital & Riwayat Kegiatan Anda
              </h2>
              <p className="text-xs text-slate-500 mt-1">Unduh sertifikat penghargaan keaktifan resmi acuan beasiswa Bank Indonesia secara real-time.</p>
            </div>

            <div className="border border-slate-800 bg-slate-900/40 p-5 rounded-2xl shadow-lg">
              <CertificateGenerator user={user} />
            </div>

            {/* Riwayat Kegiatan / Activity History */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
              <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center">
                <CheckCircle className="w-4 h-4 text-emerald-500 mr-1.5" />
                Dafar Riwayat Kegiatan & Absensi QR Anda
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-950/80 font-mono text-[9px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                      <th className="py-3 px-4 font-semibold">Nama Event</th>
                      <th className="py-3 px-4 font-semibold">Tanggal</th>
                      <th className="py-3 px-4 font-semibold">Tempat</th>
                      <th className="py-3 px-4 font-semibold text-center">Hadiah Poin</th>
                      <th className="py-3 px-4 font-semibold text-right">Status Absensi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {events.some(e => e.userRegistered) ? (
                      events.filter(e => e.userRegistered).map(e => (
                        <tr key={e.id} className="hover:bg-slate-850/20 transition-all">
                          <td className="py-3.5 px-4 font-bold text-slate-100">{e.title}</td>
                          <td className="py-3.5 px-4 font-mono text-slate-400">{e.date}</td>
                          <td className="py-3.5 px-4 text-slate-400">{e.location}</td>
                          <td className="py-3.5 px-4 text-center font-mono text-amber-400 font-bold">+{e.pointsReward} Pts</td>
                          <td className="py-3.5 px-4 text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              e.userAttended 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : 'bg-amber-500/10 text-amber-550 border border-amber-500/20'
                            }`}>
                              {e.userAttended ? 'Hadir (Verified)' : 'Terdaftar'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-550 italic">Belum ada riwayat pendaftaran event. Silakan daftar beasiswa di menu kegiatan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* INTERACTIVE EVENT CALENDAR TAB */}
        {activeTab === 'calendar' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5">
              <h2 className="text-xl font-bold flex items-center text-slate-100">
                <CalendarDays className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0" />
                Kalender Organisasi GenBI
              </h2>
              <p className="text-xs text-slate-500 mt-1">Jadwal lengkap program kerja harian, rapat koordinasi koordinat cabang, dan event sosialisasi Bank Indonesia.</p>
            </div>

            {/* Beautiful Interactive Monthly Calendar Panel */}
            <div className="bg-slate-900 border border-slate-805 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <span className="text-base font-black text-slate-100 font-sans">Juni 2026</span>
                <span className="px-2.5 py-1 bg-[#0047AB]/15 text-[#0047AB] border border-[#0047AB]/20 text-[10px] font-bold rounded-lg uppercase">Beasiswa Semester Genap</span>
              </div>

              {/* Grid headers */}
              <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono uppercase font-black text-slate-550 border-b border-slate-800 pb-2 mb-2">
                <span>Sen</span>
                <span>Sel</span>
                <span>Rab</span>
                <span>Kam</span>
                <span>Jum</span>
                <span>Sab</span>
                <span>Min</span>
              </div>

              {/* Day grid */}
              <div className="grid grid-cols-7 gap-3 text-center text-xs">
                {Array.from({ length: 30 }).map((_, idx) => {
                  const day = idx + 1;
                  const dateStr = `2026-06-${day.toString().padStart(2, '0')}`;
                  const matchedEvents = events.filter(e => e.date === dateStr);
                  
                  return (
                    <div 
                      key={day} 
                      className={`min-h-[76px] bg-slate-950/40 p-2 rounded-xl border flex flex-col justify-between items-stretch text-left group transition-all hover:bg-slate-850/30 ${
                        matchedEvents.length > 0 ? 'border-[#0047AB]/70 bg-[#0047AB]/5' : 'border-slate-850/65'
                      }`}
                    >
                      <span className={`font-mono text-[10px] text-slate-500 ${matchedEvents.length > 0 ? 'text-[#0047AB] font-bold' : ''}`}>
                        {day}
                      </span>
                      {matchedEvents.map(e => (
                        <div 
                          key={e.id} 
                          title={e.title}
                          className="text-[9px] truncate bg-[#0047AB]/20 text-blue-300 font-bold border border-blue-500/20 rounded px-1 mt-1 leading-relaxed"
                        >
                          {e.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* OPERATIONAL REPORTS AND ANALYTICS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="border-b border-slate-800 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center text-slate-100">
                  <FileText className="w-5.5 h-5.5 text-amber-500 mr-2 shrink-0 animate-pulse" />
                  Laporan Akuntabilitas & Statistik Organisasi
                </h2>
                <p className="text-xs text-slate-500 mt-1">Ekspor komprehensif, performa divisi proker, serta keaktifan penerima beasiswa Bank Indonesia.</p>
              </div>
              <button 
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#0047AB] hover:bg-[#003c91] text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0 cursor-pointer"
              >
                Cetak Laporan Resmi
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 shadow-md">
                <p className="text-[10px] font-mono uppercase text-slate-500 font-black">Anggota Teraktif</p>
                <p className="text-lg font-bold text-slate-100 mt-2">
                  {leaderboard.length > 0 ? leaderboard.sort((a,b) => b.points - a.points)[0]?.name : '-'}
                </p>
                <p className="text-[10px] text-amber-400 font-bold mt-1">
                  ★ {leaderboard.length > 0 ? leaderboard.sort((a,b) => b.points - a.points)[0]?.points : 0} Poin Keaktifan
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 shadow-md">
                <p className="text-[10px] font-mono uppercase text-slate-500 font-black">Agenda Sukses Terbuka</p>
                <p className="text-lg font-bold text-slate-100 mt-2">
                  {events.length} Terdaftar
                </p>
                <p className="text-[10px] text-emerald-400 font-bold mt-1">
                  Mencakup Beasiswa BI
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900 shadow-md">
                <p className="text-[10px] font-mono uppercase text-slate-500 font-black">Realisasi Anggaran Proker</p>
                <p className="text-lg font-bold text-slate-100 mt-2">
                  Rp 14.500.000 / Rp 20.000.000
                </p>
                <p className="text-[10px] text-purple-400 font-bold mt-1">
                  72.5% Penyerapan Dana
                </p>
              </div>
            </div>

            {/* Visual reports breakdown - Division Performance custom percentage lines */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <h3 className="text-xs font-bold text-slate-150 mb-5 uppercase font-mono tracking-wider">Performa Penyebaran Divisi</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-300">Pendidikan (Protokoler Beasiswa)</span>
                    <span className="text-slate-105 font-mono">92%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#0047AB] h-full" style={{ width: '92%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-300">Hubungan Masyarakat & Media</span>
                    <span className="text-slate-105 font-mono">81%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-[#D4AF37] h-full" style={{ width: '81%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-300">Sosial Masyarakat & Peduli Negeri</span>
                    <span className="text-slate-105 font-mono">75%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-300">Kewirausahaan Mandiri / Ekraf</span>
                    <span className="text-slate-105 font-mono">60%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-purple-600 h-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
