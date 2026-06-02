# GenBI Connect

Platform manajemen organisasi terpadu dan sistem poin keaktifan digital bagi komunitas **Generasi Baru Indonesia (GenBI)**, penerima Beasiswa Bank Indonesia (BI). Dibangun menggunakan arsitektur modern Client-Server yang tangguh, responsive, dan dilengkapi asisten AI pintar terintegrasi.

---

## 📂 Struktur Repositori Production-Ready

Pemisahan struktur folder dirancang rapi untuk memisahkan logika client (Frontend) dan server/database (Backend).

```text
genbi-connect/
├── client/                      # Frontend SPA (React.js, Tailwind CSS, Axios)
│   ├── public/                  # Aset gambar publik statis
│   ├── src/
│   │   ├── components/          # Komponen UI modular (Sidebar, Scanner, AI, Srtfkt)
│   │   ├── types.ts             # Deklarasi Type sistem global
│   │   ├── App.tsx              # Gerbang utama Router Tab & Page State
│   │   ├── main.tsx             # Entry point browser rendering
│   │   └── index.css            # Desain global Tailwind CSS import
│   ├── package.json
│   └── vite.config.ts           # Integrasi Vite bundler
│
├── server/                      # Backend REST API Gateway (Node.js, Express, PostgreSQL / JWT)
│   ├── db.ts                    # Relational object-database manager (Persist ke JSON)
│   ├── auth.ts                  # Middleware verifikator JWT & kontrol akses Peran
│   ├── gemini.ts                # Handler integrasi Kecerdasan Buatan (Google Gemini API)
│   ├── routes.ts                # Pemetaan endpoint utuh REST API
│   └── database.json            # Mock/Dummy Database aktif untuk simulasi
│
├── .env.example                 # Panduan variabel lingkungan aman
├── Dockerfile                   # Dockerfile multi-stage production build
├── docker-compose.yml           # Orkestrasi container PostgreSQL + Server
├── schema.sql                   # DDL database schema PostgreSQL lengkap
└── README.md                    # Dokumentasi lengkap navigasi & deployment
```

---

## 🗄️ Database Schema PostgreSQL Lengkap (`schema.sql`)

Disediakan skema relasional SQL murni PostgreSQL untuk di-import langsung di server production (misalnya di Railway atau Supabase).

```sql
-- DDL untuk GenBI Connect DB PostgreSQL

-- 1. ENUM Peran Kuasa
CREATE TYPE user_role AS ENUM ('admin', 'pengurus', 'anggota');
CREATE TYPE program_status AS ENUM ('planning', 'ongoing', 'completed');
CREATE TYPE registration_status AS ENUM ('registered', 'attended');
CREATE TYPE point_mutation_type AS ENUM ('earn', 'redeem', 'penalty');

-- 2. TABEL PENGGUNA (Users)
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'anggota',
    points INT DEFAULT 100,
    university VARCHAR(100),
    major VARCHAR(100),
    generation VARCHAR(50),
    phone VARCHAR(20),
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABEL PROGRAM KERJA (Work Programs)
CREATE TABLE work_programs (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    division VARCHAR(100) NOT NULL,
    status program_status DEFAULT 'planning',
    points_reward INT NOT NULL,
    target_participants INT DEFAULT 0,
    budget VARCHAR(50),
    head_of_program VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABEL AGENDA KEGIATAN (Events)
CREATE TABLE events (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    time VARCHAR(50) NOT NULL,
    location VARCHAR(255) NOT NULL,
    points_reward INT NOT NULL,
    qr_code_uid VARCHAR(100) UNIQUE NOT NULL,
    created_by VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABEL REGISTRASI & ABSENSI KEGIATAN (Event Registrations)
CREATE TABLE event_registrations (
    id VARCHAR(50) PRIMARY KEY,
    event_id VARCHAR(50) REFERENCES events(id) ON DELETE CASCADE,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    status registration_status DEFAULT 'registered',
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    attended_at TIMESTAMP,
    UNIQUE(event_id, user_id)
);

-- 6. TABEL PENGUMUMAN (Announcements)
CREATE TABLE announcements (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) NOT NULL,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. TABEL UTAS DISKUSI FORUM (Forum Posts)
CREATE TABLE forum_posts (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    user_name VARCHAR(100),
    user_role VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. TABEL BALASAN FORUM (Forum Replies)
CREATE TABLE forum_replies (
    id VARCHAR(50) PRIMARY KEY,
    post_id VARCHAR(50) REFERENCES forum_posts(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    user_name VARCHAR(100),
    user_role VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. TABEL BANK MATERI (Materials)
CREATE TABLE materials (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    file_url VARCHAR(255) DEFAULT '#',
    file_size VARCHAR(50) DEFAULT '1.5 MB',
    download_count INT DEFAULT 0,
    uploaded_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. TABEL GALERI KEGIATAN (Gallery)
CREATE TABLE gallery (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    image_url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. TABEL RIWAYAT TRANSAKSI POIN (Points History)
CREATE TABLE points_history (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    activity_name VARCHAR(255) NOT NULL,
    points_change INT NOT NULL,
    type point_mutation_type NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tambahkan indexing kunci untuk kecepatan pencarian
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_points_desc ON users(points DESC);
CREATE INDEX idx_event_qr ON events(qr_code_uid);
