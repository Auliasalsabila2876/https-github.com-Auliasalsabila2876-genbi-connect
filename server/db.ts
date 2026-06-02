/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { 
  User, 
  WorkProgram, 
  Event, 
  EventRegistration, 
  Announcement, 
  ForumPost, 
  BankMaterial, 
  GalleryItem, 
  PointHistory,
  OrganizationStats
} from '../src/types';

const DB_FILE = path.join(process.cwd(), 'database.json');

// Interface representing the database schema structure
interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  workPrograms: WorkProgram[];
  events: Event[];
  registrations: EventRegistration[];
  announcements: Announcement[];
  posts: ForumPost[];
  materials: BankMaterial[];
  gallery: GalleryItem[];
  pointsHistory: PointHistory[];
}

// Function to hash passwords using standard SHA256 (safe, native, zero dependencies)
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Initial Mock/Dummy Data in Indonesian for GenBI Connect
const initialData: DatabaseSchema = {
  users: [
    {
      id: 'usr_admin',
      name: 'Rian Hidayat',
      email: 'admin@genbiconnect.com',
      role: 'admin',
      points: 1200,
      university: 'Universitas Indonesia',
      major: 'Ilmu Komputer',
      generation: 'GenBI 11',
      phone: '081234567890',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
      createdAt: new Date('2025-01-10').toISOString(),
      passwordHash: hashPassword('Admin123!'),
      status: 'Active'
    },
    {
      id: 'usr_pengurus1',
      name: 'Siti Sarah',
      email: 'pengurus@genbiconnect.com',
      role: 'pengurus',
      points: 950,
      university: 'Institut Teknologi Bandung',
      major: 'Teknik Industri',
      generation: 'GenBI 11',
      phone: '082345678901',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
      createdAt: new Date('2025-01-15').toISOString(),
      passwordHash: hashPassword('Pengurus123!'),
      status: 'Active'
    },
    {
      id: 'usr_anggota1',
      name: 'Budi Santoso',
      email: 'anggota@genbiconnect.com',
      role: 'anggota',
      points: 420,
      university: 'Universitas Indonesia',
      major: 'Ekonomi Pembangunan',
      generation: 'GenBI 12',
      phone: '083456789012',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
      createdAt: new Date('2025-02-01').toISOString(),
      passwordHash: hashPassword('Anggota123!'),
      status: 'Active'
    },
    {
      id: 'usr_anggota2',
      name: 'Dewi Lestari',
      email: 'dewi.lestari@genbi.org',
      role: 'anggota',
      points: 780,
      university: 'Universitas Airlangga',
      major: 'Manajemen',
      generation: 'GenBI 12',
      phone: '084567890123',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
      createdAt: new Date('2025-02-03').toISOString(),
      passwordHash: hashPassword('anggota123'),
      status: 'Active'
    },
    {
      id: 'usr_pending1',
      name: 'Ahmad Rafli',
      email: 'rafli@gmail.com',
      role: 'anggota',
      points: 100,
      university: 'Universitas Padjadjaran',
      major: 'Akuntansi',
      generation: 'GenBI 12',
      phone: '085678901234',
      avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Ahmad',
      createdAt: new Date('2025-02-05').toISOString(),
      passwordHash: hashPassword('anggota123'),
      status: 'Pending'
    }
  ],
  workPrograms: [
    {
      id: 'prog_1',
      title: 'GenBI Mengajar',
      description: 'Program pengajaran anak-anak di daerah pesisir mengenai literasi keuangan dan digital.',
      division: 'Pendidikan',
      status: 'ongoing',
      pointsReward: 150,
      targetParticipants: 30,
      budget: 'Rp 2.500.000',
      headOfProgram: 'Siti Sarah',
      createdAt: new Date('2025-01-20').toISOString()
    },
    {
      id: 'prog_2',
      title: 'GenBI Preneur Seminar',
      description: 'Seminar kewirausahaan digital dan UMKM pendampingan Bank Indonesia.',
      division: 'Kewirausahaan',
      status: 'completed',
      pointsReward: 100,
      targetParticipants: 100,
      budget: 'Rp 4.000.000',
      headOfProgram: 'Aris Setiawan',
      createdAt: new Date('2025-02-10').toISOString()
    },
    {
      id: 'prog_3',
      title: 'Bersih Pantai & Tanam Mangrove',
      description: 'Aksi peduli lingkungan pesisir serta edukasi bahaya perubahan iklim.',
      division: 'Sosial Lingkungan',
      status: 'planning',
      pointsReward: 200,
      targetParticipants: 50,
      budget: 'Rp 3.500.000',
      headOfProgram: 'Linda Lestari',
      createdAt: new Date('2025-03-01').toISOString()
    }
  ],
  events: [
    {
      id: 'ev_1',
      title: 'Sosialisasi QRIS dan CBIM (Cinta Bangga Paham Rupiah)',
      description: 'Edukasi masyarakat pasar tradisional tentang pembayaran non-tunai menggunakan QRIS dan cara merawat uang Rupiah.',
      date: '2026-06-15',
      time: '08:00 - 12:00',
      location: 'Pasar Rakyat Baru & Balai Desa',
      pointsReward: 80,
      qrCodeUid: 'qris-cbim-2026',
      created_by: 'usr_pengurus1',
      createdAt: new Date('2025-02-15').toISOString()
    },
    {
      id: 'ev_2',
      title: 'Rapat Koordinasi Bulanan GenBI',
      description: 'Evaluasi program kerja berjalan dan persiapan aksi sosial peduli pesisir.',
      date: '2026-06-10',
      time: '19:00 - 21:00',
      location: 'Online via Zoom Meeting',
      pointsReward: 30,
      qrCodeUid: 'rakor-juni-2026',
      created_by: 'usr_admin',
      createdAt: new Date('2025-02-20').toISOString()
    },
    {
      id: 'ev_3',
      title: 'Leadership Camp Beasiswa Bank Indonesia 2026',
      description: 'Pelatihan kepemimpinan tingkat lanjut yang diselenggarakan bersama Kantor Perwakilan Bank Indonesia.',
      date: '2026-07-05',
      time: '08:00 - selesai',
      location: 'KPW Bank Indonesia Convention Hall',
      pointsReward: 250,
      qrCodeUid: 'leadcamp-bi-2026',
      created_by: 'usr_admin',
      createdAt: new Date('2025-03-01').toISOString()
    }
  ],
  registrations: [
    {
      id: 'reg_1',
      eventId: 'ev_1',
      userId: 'usr_anggota1',
      status: 'attended',
      registeredAt: new Date('2025-02-16').toISOString(),
      attendedAt: new Date('2026-06-15T08:15:00Z').toISOString()
    },
    {
      id: 'reg_2',
      eventId: 'ev_1',
      userId: 'usr_anggota2',
      status: 'registered',
      registeredAt: new Date('2025-02-17').toISOString()
    }
  ],
  announcements: [
    {
      id: 'ann_1',
      title: 'Pendaftaran Re-boarding / Laporan Beasiswa BI Semester Genap',
      content: 'Diberitahukan kepada seluruh penerima Beasiswa Bank Indonesia periode aktif untuk segera mengunggah Laporan Aktivitas Akademik dan Organisasi semester terakhir melalui bank materi paling lambat tanggal 25 Juni 2026 sebagai syarat administrasi keberlanjutan beasiswa.',
      category: 'beasiswa',
      created_by: 'usr_admin',
      createdAt: new Date('2026-06-01').toISOString()
    },
    {
      id: 'ann_2',
      title: 'Kebijakan Kampanye Cinta Bangga Paham (CBP) Rupiah',
      content: 'Instruksi dari Bank Indonesia untuk meningkatkan aksi edukasi CBP Rupiah di berbagai kanal media sosial GenBI masing-masing cabang. Jadwal publikasi konten edukasi mingguan akan dibagikan di grup.',
      category: 'bi',
      created_by: 'usr_admin',
      createdAt: new Date('2026-05-28').toISOString()
    }
  ],
  posts: [
    {
      id: 'post_1',
      title: 'Tips Lolos Beasiswa Bank Indonesia & Tahapan Wawancara',
      content: 'Halo teman-teman! Saya mau sharing beberapa hal yang biasa ditanyakan saat sesi wawancara dengan perwakilan Bank Indonesia, salah satunya adalah pemahaman dasar mengenai tugas pokok Bank Indonesia dan kontribusi apa yang bisa kalian berikan jika terpilih di GenBI.',
      userId: 'usr_pengurus1',
      userName: 'Siti Sarah',
      userRole: 'pengurus',
      createdAt: new Date('2025-02-25').toISOString(),
      replies: [
        {
          id: 'rep_1',
          content: 'Sangat bermanfaat kak! Kemarin saya juga ditanya mengenai kontribusi di divisi edukasi rupiah.',
          userId: 'usr_anggota1',
          userName: 'Budi Santoso',
          userRole: 'anggota',
          createdAt: new Date('2025-02-25T10:00:00Z').toISOString()
        }
      ]
    },
    {
      id: 'post_2',
      title: 'Ide Aksi Pengabdian Masyarakat untuk Divisi Kesehatan',
      content: 'Bagaimana kalau kita adakan penyuluhan gizi seimbang dan sarapan sehat untuk anak-anak SD pesisir, berbarengan dengan program GenBI Mengajar? Jadi bisa lebih komprehensif.',
      userId: 'usr_anggota2',
      userName: 'Dewi Lestari',
      userRole: 'anggota',
      createdAt: new Date('2025-03-02').toISOString(),
      replies: []
    }
  ],
  materials: [
    {
      id: 'mat_1',
      title: 'Panduan Edukasi Cinta Bangga Paham Rupiah 2026',
      description: 'Slide materi resmi KPW Bank Indonesia untuk pedoman agen sosialisasi GenBI.',
      category: 'materi_bi',
      fileUrl: '#',
      fileSize: '4.2 MB',
      downloadCount: 42,
      uploadedBy: 'Rian Hidayat',
      createdAt: new Date('2025-01-20').toISOString()
    },
    {
      id: 'mat_2',
      title: 'Modul Kepemimpinan & Manajemen Organisasi',
      description: 'Materi leadership camp tingkat dasar mengenai manajemen isu, kepengurusan, dan manajemen konflik.',
      category: 'leadership',
      fileUrl: '#',
      fileSize: '8.1 MB',
      downloadCount: 29,
      uploadedBy: 'Siti Sarah',
      createdAt: new Date('2025-02-05').toISOString()
    }
  ],
  gallery: [
    {
      id: 'gal_1',
      title: 'Pemberian Beasiswa Bank Indonesia Secara Simbolis',
      description: 'Penyerahan beasiswa secara simbolis oleh Kepala Kantor Perwakilan Bank Indonesia kepada perwakilan mahasiswa.',
      imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800',
      date: '2025-02-15'
    },
    {
      id: 'gal_2',
      title: 'GenBI Mengajar Jilid I',
      description: 'Keceriaan anak-anak pesisir belajar menyusun celengan impian bersama kakak-kakak GenBI.',
      imageUrl: 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&q=80&w=800',
      date: '2025-02-28'
    }
  ],
  pointsHistory: [
    {
      id: 'hist_1',
      userId: 'usr_anggota1',
      activityName: 'Menghadiri Sosialisasi QRIS',
      pointsChange: 80,
      type: 'earn',
      createdAt: new Date('2026-06-15T12:00:00Z').toISOString()
    },
    {
      id: 'hist_2',
      userId: 'usr_anggota2',
      activityName: 'Membeli Seragam GenBI dengan Poin',
      pointsChange: 150,
      type: 'redeem',
      createdAt: new Date('2025-02-18').toISOString()
    }
  ]
};

// Database state accessor with auto-file persistence
class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = initialData;
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf8');
        this.data = JSON.parse(fileContent);
      } else {
        this.save();
      }
    } catch (e) {
      console.error('Error loading database. using default initialData.', e);
      this.data = initialData;
    }
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error('Error saving database.', e);
    }
  }

  // Getters & operations for tables
  public getUsers() { return this.data.users; }
  public getPrograms() { return this.data.workPrograms; }
  public getEvents() { return this.data.events; }
  public getRegistrations() { return this.data.registrations; }
  public getAnnouncements() { return this.data.announcements; }
  public getPosts() { return this.data.posts; }
  public getMaterials() { return this.data.materials; }
  public getGallery() { return this.data.gallery; }
  public getPointsHistory() { return this.data.pointsHistory; }

  // Helpers
  public getUserById(id: string) {
    return this.data.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: User & { passwordHash: string }) {
    this.data.users.push(user);
    this.save();
    return user;
  }

  public updateUser(id: string, updates: Partial<User>) {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      this.data.users[idx] = { ...this.data.users[idx], ...updates };
      this.save();
      return this.data.users[idx];
    }
    return null;
  }

  public createProgram(prog: WorkProgram) {
    this.data.workPrograms.unshift(prog); // newest first
    this.save();
    return prog;
  }

  public deleteProgram(id: string) {
    this.data.workPrograms = this.data.workPrograms.filter(p => p.id !== id);
    this.save();
  }

  public updateProgramStatus(id: string, status: 'planning' | 'ongoing' | 'completed') {
    const prog = this.data.workPrograms.find(p => p.id === id);
    if (prog) {
      prog.status = status;
      this.save();
      return prog;
    }
    return null;
  }

  public createEvent(ev: Event) {
    this.data.events.unshift(ev);
    this.save();
    return ev;
  }

  public deleteEvent(id: string) {
    this.data.events = this.data.events.filter(e => e.id !== id);
    this.data.registrations = this.data.registrations.filter(r => r.eventId !== id);
    this.save();
  }

  public createRegistration(reg: EventRegistration) {
    const exists = this.data.registrations.find(r => r.eventId === reg.eventId && r.userId === reg.userId);
    if (exists) return exists;
    this.data.registrations.push(reg);
    this.save();
    return reg;
  }

  public updateRegistrationStatus(id: string, status: 'registered' | 'attended', attendedAt?: string) {
    const reg = this.data.registrations.find(r => r.id === id);
    if (reg) {
      reg.status = status;
      if (attendedAt) reg.attendedAt = attendedAt;
      this.save();
      return reg;
    }
    return null;
  }

  public createAnnouncement(ann: Announcement) {
    this.data.announcements.unshift(ann);
    this.save();
    return ann;
  }

  public deleteAnnouncement(id: string) {
    this.data.announcements = this.data.announcements.filter(a => a.id !== id);
    this.save();
  }

  public createPost(post: ForumPost) {
    this.data.posts.unshift(post);
    this.save();
    return post;
  }

  public addReply(postId: string, reply: any) {
    const post = this.data.posts.find(p => p.id === postId);
    if (post) {
      if (!post.replies) post.replies = [];
      post.replies.push(reply);
      this.save();
      return post;
    }
    return null;
  }

  public createMaterial(mat: BankMaterial) {
    this.data.materials.unshift(mat);
    this.save();
    return mat;
  }

  public incrementMaterialDownload(id: string) {
    const mat = this.data.materials.find(m => m.id === id);
    if (mat) {
      mat.downloadCount++;
      this.save();
      return mat;
    }
    return null;
  }

  public createGalleryItem(item: GalleryItem) {
    this.data.gallery.unshift(item);
    this.save();
    return item;
  }

  public addPoints(userId: string, amount: number, activityName: string, type: 'earn' | 'redeem' | 'penalty') {
    const user = this.getUserById(userId);
    if (user) {
      const realAmount = type === 'earn' ? Math.abs(amount) : -Math.abs(amount);
      user.points = Math.max(0, user.points + realAmount);
      
      const historyItem: PointHistory = {
        id: 'hist_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
        userId,
        activityName,
        pointsChange: realAmount,
        type,
        createdAt: new Date().toISOString()
      };
      
      this.data.pointsHistory.unshift(historyItem);
      this.save();
      return user;
    }
    return null;
  }

  public getStats(): OrganizationStats {
    const totalMembers = this.data.users.length;
    const totalEvents = this.data.events.length;
    const totalPrograms = this.data.workPrograms.length;
    const totalPoints = this.data.users.reduce((acc, u) => acc + u.points, 0);
    const averagePoints = totalMembers > 0 ? Math.round(totalPoints / totalMembers) : 0;
    
    // Calculate division participation
    const divisionParticipation: { [key: string]: number } = {};
    this.data.workPrograms.forEach(p => {
      divisionParticipation[p.division] = (divisionParticipation[p.division] || 0) + 1;
    });

    // Simple attendance calculation
    const totalRegs = this.data.registrations.length;
    const attendedRegs = this.data.registrations.filter(r => r.status === 'attended').length;
    const eventAttendanceRate = totalRegs > 0 ? Math.round((attendedRegs / totalRegs) * 100) : 75; // fallback defaults

    return {
      totalMembers,
      totalEvents,
      totalPrograms,
      totalPoints,
      averagePoints,
      divisionParticipation,
      eventAttendanceRate
    };
  }
}

export const db = new Database();
export { hashPassword };
