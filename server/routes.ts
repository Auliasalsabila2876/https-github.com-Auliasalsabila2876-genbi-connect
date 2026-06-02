/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from 'express';
import { db, hashPassword } from './db';
import { authenticateToken, requireRole, signToken, AuthenticatedRequest } from './auth';
import { askGenBIAssistant } from './gemini';
import { User, Event, EventRegistration, WorkProgram, Announcement, ForumPost, BankMaterial, GalleryItem } from '../src/types';

const router = Router();

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================

router.post('/auth/register', (req: Request, res: Response) => {
  try {
    const { name, email, password, university, major, generation, phone } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Nama, Email, dan Password wajib diisi.' });
      return;
    }

    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      res.status(400).json({ error: 'Alamat Email sudah terdaftar.' });
      return;
    }

    const newUser: User & { passwordHash: string } = {
      id: 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      name,
      email: email.toLowerCase(),
      role: 'anggota', // default newly registered user is anggota
      points: 100, // welcome multiplier gift
      university,
      major,
      generation: generation || 'GenBI 12',
      phone,
      avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
      status: 'Pending'
    };

    db.createUser(newUser);

    // Track active point welcome history
    db.addPoints(newUser.id, 100, 'Bonus Pendaftaran Awal GenBI Connect', 'earn');

    // Create token payload containing public metadata
    const tokenPayload = {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      name: newUser.name
    };

    const token = signToken(tokenPayload);

    // Return sensitive database payload stripped of internal password hash
    const { passwordHash, ...userToReturn } = newUser;
    res.status(201).json({ user: userToReturn, token });
  } catch (error) {
    res.status(500).json({ error: 'Terjadi kegagalan pendaftaran akun.' });
  }
});

router.post('/auth/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email dan password harus disertakan.' });
      return;
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Kredensial login salah atau tidak terdaftar.' });
      return;
    }

    const incomingHash = hashPassword(password);
    if (user.passwordHash !== incomingHash) {
      res.status(401).json({ error: 'Match password salah.' });
      return;
    }

    // Sign payload
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    };

    const token = signToken(tokenPayload);

    const { passwordHash, ...userToReturn } = user;
    res.json({ user: userToReturn, token });
  } catch (error) {
    res.status(500).json({ error: 'Terjadi kegagalan sistem login.' });
  }
});

router.get('/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Sesi kedaluwarsa.' });
      return;
    }
    const user = db.getUserById(req.user.id);
    if (!user) {
      res.status(404).json({ error: 'Profil tidak ditemukan.' });
      return;
    }
    const { passwordHash, ...userToReturn } = user;
    res.json(userToReturn);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil detail sesi aktif.' });
  }
});

// ==========================================
// 2. STATISTICS ENDPOINT
// ==========================================

router.get('/stats', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = db.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Gagal merender statistik organisasi.' });
  }
});

// ==========================================
// 3. MEMBERS ENDPOINTS (ROLE CHECK INTEGRATED)
// ==========================================

router.get('/members', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const users = db.getUsers().map(({ passwordHash, ...u }) => u);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menarik daftar anggota.' });
  }
});

// Admin can adjust user roles
router.put('/members/:id/role', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (role !== 'admin' && role !== 'pengurus' && role !== 'anggota') {
      res.status(400).json({ error: 'Peran baru tidak valid.' });
      return;
    }

    const updatedUser = db.updateUser(id, { role });
    if (!updatedUser) {
      res.status(404).json({ error: 'User tidak ditemukan.' });
      return;
    }

    const { passwordHash, ...userToReturn } = updatedUser as any;
    res.json({ message: 'Pembaharuan peran sukses!', user: userToReturn });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengubah peran anggota.' });
  }
});

// Admin can approve or reject pending members status
router.put('/members/:id/status', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== 'Active' && status !== 'Pending' && status !== 'Rejected') {
      res.status(400).json({ error: 'Status tidak valid.' });
      return;
    }

    const updatedUser = db.updateUser(id, { status });
    if (!updatedUser) {
      res.status(404).json({ error: 'User tidak ditemukan.' });
      return;
    }

    const { passwordHash, ...userToReturn } = updatedUser as any;
    res.json({ message: 'Status anggota berhasil diperbarui!', user: userToReturn });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengubah status pendaftaran anggota.' });
  }
});

// Admin or Pengurus can grant points manually
router.put('/members/:id/points', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { pointsChange, activityName, type } = req.body;

    if (!pointsChange || typeof pointsChange !== 'number' || !activityName) {
      res.status(400).json({ error: 'Parameter pointsChange dan activityName diperlukan.' });
      return;
    }

    const updatedUser = db.addPoints(id, pointsChange, activityName, type || 'earn');
    if (!updatedUser) {
      res.status(404).json({ error: 'User tidak ditemukan.' });
      return;
    }

    const { passwordHash, ...userToReturn } = updatedUser as any;
    res.json({ message: 'Pemberian poin berhasil!', user: userToReturn });
  } catch (error) {
    res.status(500).json({ error: 'Gagal merubah poin anggota.' });
  }
});

// ==========================================
// 4. PROGRAM KERJA ENDPOINTS
// ==========================================

router.get('/programs', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    res.json(db.getPrograms());
  } catch (error) {
    res.status(500).json({ error: 'Gagal memuat proker.' });
  }
});

router.post('/programs', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, division, pointsReward, targetParticipants, budget, headOfProgram } = req.body;

    if (!title || !description || !division || !pointsReward) {
      res.status(400).json({ error: 'Atribut program kerja utama diperlukan.' });
      return;
    }

    const newProgram: WorkProgram = {
      id: 'prog_' + Date.now().toString(36),
      title,
      description,
      division,
      status: 'planning',
      pointsReward: Number(pointsReward),
      targetParticipants: Number(targetParticipants) || 0,
      budget,
      headOfProgram,
      createdAt: new Date().toISOString()
    };

    db.createProgram(newProgram);
    res.status(201).json(newProgram);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menyusun program kerja baru.' });
  }
});

router.put('/programs/:id/status', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== 'planning' && status !== 'ongoing' && status !== 'completed') {
      res.status(400).json({ error: 'Status program kerja tidak valid.' });
      return;
    }

    const updated = db.updateProgramStatus(id, status);
    if (!updated) {
      res.status(404).json({ error: 'Program kerja tidak ditemukan.' });
      return;
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Gagal memperbaharui status proker.' });
  }
});

router.delete('/programs/:id', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    db.deleteProgram(id);
    res.json({ message: 'Program kerja dihapus secara permanen.' });
  } catch (error) {
    res.status(500).json({ error: 'Gagal menghapus proker.' });
  }
});

// ==========================================
// 5. EVENT ENDPOINTS (REGISTRATIONS + LIVE SCAN)
// ==========================================

router.get('/events', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const events = db.getEvents();
    const registrations = db.getRegistrations();
    const userId = req.user?.id;

    // Map each event with aggregate count & current user registered status
    const output = events.map(e => {
      const regCount = registrations.filter(r => r.eventId === e.id).length;
      const attendCount = registrations.filter(r => r.eventId === e.id && r.status === 'attended').length;
      const userReg = registrations.find(r => r.eventId === e.id && r.userId === userId);

      return {
        ...e,
        registeredCount: regCount,
        attendedCount: attendCount,
        userRegistered: !!userReg,
        userAttended: userReg?.status === 'attended'
      };
    });

    res.json(output);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menarik daftar event.' });
  }
});

router.post('/events', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, date, time, location, pointsReward, qrCodeUid } = req.body;

    if (!title || !description || !date || !time || !location || !pointsReward) {
      res.status(400).json({ error: 'Atribut event wajib dilengkapi.' });
      return;
    }

    const newEvent: Event = {
      id: 'ev_' + Date.now().toString(36),
      title,
      description,
      date,
      time,
      location,
      pointsReward: Number(pointsReward),
      qrCodeUid: qrCodeUid || 'qr_' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      created_by: req.user!.id,
      createdAt: new Date().toISOString()
    };

    db.createEvent(newEvent);
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: 'Gagal merancang event baru.' });
  }
});

router.delete('/events/:id', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    db.deleteEvent(id);
    res.json({ message: 'Event bersangkutan berhasil dihapus.' });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengeliminasi event.' });
  }
});

// Register for Event
router.post('/events/:id/register', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const event = db.getEvents().find(e => e.id === id);
    if (!event) {
      res.status(404).json({ error: 'Event tidak ditemukan.' });
      return;
    }

    const reg: EventRegistration = {
      id: 'reg_' + Date.now().toString(36),
      eventId: id,
      userId,
      status: 'registered',
      registeredAt: new Date().toISOString()
    };

    db.createRegistration(reg);
    res.status(201).json({ message: 'Registrasi kepesertaan berhasil!', registration: reg });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendaftar ke kegiatan.' });
  }
});

// Attendance point claim using the QR Code scanner
router.post('/events/scan', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { qrCodeUid } = req.body;
    const userId = req.user!.id;

    if (!qrCodeUid) {
      res.status(400).json({ error: 'Kode QR wajib dicantumkan.' });
      return;
    }

    const event = db.getEvents().find(e => e.qrCodeUid.toUpperCase() === qrCodeUid.trim().toUpperCase());
    if (!event) {
      res.status(404).json({ error: 'Kode QR tidak dikenali sebagai event GenBI aktif.' });
      return;
    }

    // Check if registration exists, if not construct one
    let reg = db.getRegistrations().find(r => r.eventId === event.id && r.userId === userId);
    
    if (reg) {
      if (reg.status === 'attended') {
        res.status(400).json({ error: 'Anda sudah tercatat melakukan absensi kehadiran di event ini!' });
        return;
      }
      db.updateRegistrationStatus(reg.id, 'attended', new Date().toISOString());
    } else {
      reg = {
        id: 'reg_' + Date.now().toString(36),
        eventId: event.id,
        userId,
        status: 'attended',
        registeredAt: new Date().toISOString(),
        attendedAt: new Date().toISOString()
      };
      db.createRegistration(reg);
    }

    // Award Points
    db.addPoints(userId, event.pointsReward, `Hadir Event: ${event.title}`, 'earn');

    res.json({
      message: 'Absensi sukses! Selamat, poin keaktifan Anda bertambah.',
      pointsEarned: event.pointsReward,
      eventTitle: event.title
    });
  } catch (error) {
    res.status(500).json({ error: 'Terjadi kegagalan memproses absensi QR.' });
  }
});

// ==========================================
// 6. ANNOUNCEMENT ENDPOINTS
// ==========================================

router.get('/announcements', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    res.json(db.getAnnouncements());
  } catch (error) {
    res.status(500).json({ error: 'Gagal menarik pengumuman.' });
  }
});

router.post('/announcements', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content || !category) {
      res.status(400).json({ error: 'Judul, konten, dan kategori pengumuman wajib diisi.' });
      return;
    }

    const newAnn: Announcement = {
      id: 'ann_' + Date.now().toString(36),
      title,
      content,
      category,
      created_by: req.user!.name,
      createdAt: new Date().toISOString()
    };

    db.createAnnouncement(newAnn);
    res.status(201).json(newAnn);
  } catch (error) {
    res.status(500).json({ error: 'Gagal membuat pengumuman baru.' });
  }
});

router.delete('/announcements/:id', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    db.deleteAnnouncement(id);
    res.json({ message: 'Pengumuman dihapus seketika.' });
  } catch (error) {
    res.status(500).json({ error: 'Gagal menghapus pengumuman.' });
  }
});

// ==========================================
// 7. DISCUSSION FORUM ENDPOINTS
// ==========================================

router.get('/forum', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    res.json(db.getPosts());
  } catch (error) {
    res.status(500).json({ error: 'Gagal memuat forum diskusi.' });
  }
});

router.post('/forum', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      res.status(400).json({ error: 'Judul dan isi pembahasan forum wajib diisi.' });
      return;
    }

    const user = db.getUserById(req.user!.id);

    const newPost: ForumPost = {
      id: 'post_' + Date.now().toString(36),
      title,
      content,
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: user?.role || 'anggota',
      createdAt: new Date().toISOString(),
      replies: []
    };

    db.createPost(newPost);
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendirikan utas diskusi baru.' });
  }
});

router.post('/forum/:id/reply', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content) {
      res.status(400).json({ error: 'Konten reply wajib diisi.' });
      return;
    }

    const user = db.getUserById(req.user!.id);
    const newReply = {
      id: 'rep_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      content,
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: user?.role || 'anggota',
      createdAt: new Date().toISOString()
    };

    const updatedPost = db.addReply(id, newReply);
    if (!updatedPost) {
      res.status(404).json({ error: 'Utas forum tidak ditemukan.' });
      return;
    }

    // Award bonus keaktifan (e.g. +5 pts for responding/joining discussion)
    db.addPoints(req.user!.id, 5, 'Kontribusi Aktif Diskusi Forum GenBI', 'earn');

    res.status(201).json({ message: 'Reply berhasil diposting!', post: updatedPost });
  } catch (error) {
    res.status(500).json({ error: 'Gagal menjawab kiriman utas.' });
  }
});

// ==========================================
// 8. BANK MATERI ENDPOINTS
// ==========================================

router.get('/materials', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    res.json(db.getMaterials());
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil arsip bank materi.' });
  }
});

router.post('/materials', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, category, fileSize } = req.body;

    if (!title || !description || !category) {
      res.status(400).json({ error: 'Judul, deskripsi, dan kategori materi wajib diisi.' });
      return;
    }

    const newMaterial: BankMaterial = {
      id: 'mat_' + Date.now().toString(36),
      title,
      description,
      category,
      fileUrl: '#',
      fileSize: fileSize || '1.5 MB',
      downloadCount: 0,
      uploadedBy: req.user!.name,
      createdAt: new Date().toISOString()
    };

    db.createMaterial(newMaterial);
    res.status(201).json(newMaterial);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendaftarkan materi baru.' });
  }
});

router.post('/materials/:id/download', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updated = db.incrementMaterialDownload(id);
    if (!updated) {
      res.status(404).json({ error: 'Dokumen tidak dapat diidentifikasi.' });
      return;
    }
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengunduh dokumen.' });
  }
});

// ==========================================
// 9. GALLERY ENDPOINTS
// ==========================================

router.get('/gallery', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    res.json(db.getGallery());
  } catch (error) {
    res.status(500).json({ error: 'Gagal meminta galeri foto.' });
  }
});

router.post('/gallery', authenticateToken, requireRole(['admin', 'pengurus']), (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, description, imageUrl, date } = req.body;

    if (!title || !description || !imageUrl) {
      res.status(400).json({ error: 'Judul, deskripsi, dan tautan gambar wajib disertakan.' });
      return;
    }

    const newItem: GalleryItem = {
      id: 'gal_' + Date.now().toString(36),
      title,
      description,
      imageUrl,
      date: date || new Date().toISOString().split('T')[0]
    };

    db.createGalleryItem(newItem);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menyimpan foto galeri kegiatan.' });
  }
});

// ==========================================
// 10. LEADERBOARD & POINTS HISTORY ROUTE
// ==========================================

router.get('/leaderboard', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const sortedUsers = db.getUsers()
      .map(({ passwordHash, ...u }) => u)
      .sort((a, b) => b.points - a.points);
    res.json(sortedUsers);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil data peringkat.' });
  }
});

router.get('/points/history', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  try {
    const history = db.getPointsHistory().filter(h => h.userId === req.user!.id);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Gagal merangkum riwayat sertifikasi poin.' });
  }
});

// ==========================================
// 11. AI CHATBOX COMPANION
// ==========================================

router.post('/ai/chat', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { prompt, history } = req.body;

    if (!prompt) {
      res.status(400).json({ error: 'Pertanyaan prompt wajib ditulis.' });
      return;
    }

    const reply = await askGenBIAssistant(prompt, history || []);
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: 'AI Assistant sedang tidak merespon saat ini.' });
  }
});

export default router;
