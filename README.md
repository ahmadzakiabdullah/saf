# 🏆 SAF — Sistem Pendaftaran Sukan Antara Fakulti

> **Versi:** v1.12.1-stable  
> **Dikemaskini:** 6 Mac 2026

Sistem pengurusan sukan antara fakulti untuk Universiti Teknikal Malaysia Melaka (UTeM). Merangkumi pendaftaran sukan, pengurusan atlet & pegawai, penjadualan perlawanan, keputusan, pungutan pingat, dan paparan umum.

---

## Tech Stack

| Komponen | Teknologi |
|----------|-----------|
| Backend | Laravel 12 (PHP 8.3) |
| Frontend | React (JSX) + Inertia.js |
| Styling | Tailwind CSS |
| Icons | Flaticon UIcons (CDN) |
| Charts | Recharts |
| PDF | DomPDF |
| Real-time | Laravel Reverb + Echo |
| Container | Docker (PHP 8.3 + Node 20) |
| Build | Vite 7 |

---

## Ciri Utama

- **Pengurusan Pengguna** — RBAC, roles & permissions, 2FA, session management
- **Pengurusan Sukan** — 23 sukan (2 fasa), Fakulti (7 UTeM), Edisi tahunan
- **Pendaftaran** — Pemilihan sukan per fakulti, daftar atlet & pegawai, kelulusan dekan
- **Perlawanan** — Undian liga, auto-generate round-robin, knockout/playoff, keputusan
- **Pungutan Pingat** — Medal tally, leaderboard, podium, auto-calculate, export PDF
- **Dashboard** — Widget sukan (Pengurus/Dekan/Admin), carta aktiviti, system health
- **Paparan Umum** — Portal utama, papan skor, keputusan per sukan, carian jadual (My Schedule)
- **Notifikasi** — In-app + email, real-time broadcasting, keputusan & pingat
- **Keselamatan** — 2FA, login throttling, password policy, security headers, maintenance mode

---

## Halaman Awam

| Route | Halaman | Penerangan |
|-------|---------|------------|
| `/` | Portal Utama | Hero banner, statistik, pengumuman, perlawanan langsung, pingat, keputusan |
| `/scoreboard` | Papan Skor | 4 tab: Medal Tally, Live, Results, Sports |
| `/scoreboard/results` | Keputusan | Kedudukan liga, bracket knockout, perlawanan per sukan |
| `/lookup` | My Schedule | Carian jadual atlet/pegawai via no. matrik / no. IC |

---

## Setup

### Prasyarat

- Docker & Docker Compose
- Node.js 20+
- Composer

### Pemasangan

```bash
# Clone repository
git clone <repo-url> saf
cd saf

# Salin fail environment
cp .env.example .env

# Bangunkan container
docker-compose up -d

# Pasang dependencies
docker exec saf_app composer install
docker exec saf_app npm install

# Jana kunci aplikasi
docker exec saf_app php artisan key:generate

# Jalankan migrasi & seeder
docker exec saf_app php artisan migrate --seed

# Build frontend
docker exec saf_app npm run build
```

### Development

```bash
# Build mode watch
docker exec saf_app npm run dev

# Build production
docker exec saf_app npm run build

# Version bump
docker exec saf_app php artisan version:bump {patch|minor|major} --notes="Penerangan"
```

---

## Struktur Projek

```
app/
├── Http/Controllers/     # Controller (Dashboard, Match, Medal, Scoreboard, dll.)
├── Models/               # Eloquent models (User, Sport, GameMatch, Athlete, dll.)
├── Notifications/        # GeneralNotification, AnnouncementNotification
├── Traits/               # LogsActivity, ResolvesFaculty
resources/
├── js/Pages/             # React pages (Inertia)
│   ├── Dashboard.jsx
│   ├── Competition/      # Matches, Results
│   ├── Medals/           # Medal Tally
│   ├── Public/           # Home, Results, Lookup (awam)
│   └── Scoreboard.jsx    # Papan skor awam
├── views/                # Blade templates (app, PDF)
routes/
├── web.php               # Web routes (awam + auth)
├── auth.php              # Authentication routes
```

---

## Peranan

| Peranan | Akses |
|---------|-------|
| **Admin** | Semua — urus edisi, sahkan pendaftaran, rekod keputusan |
| **Faculty Manager** | Urus pendaftaran sukan fakulti — pilih sukan, daftar atlet & pegawai |
| **Faculty Dean** | Lihat & luluskan/tolak penyertaan sukan fakulti |
| **User** | Lihat sahaja — fakulti, sukan, edisi |

---

## Dokumentasi Lanjut

- [ROADMAP.md](ROADMAP.md) — Pelan hala tuju sistem lengkap (Fasa 1–10)
- [VERSIONING.md](VERSIONING.md) — Pelan pembangunan modul sukan secara terperinci (Fasa A–E)

---

## Lesen

Projek dalaman UTeM. Hak cipta terpelihara.
