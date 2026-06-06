# 🗺️ SAF — System Roadmap

> **Versi Semasa:** v1.12.1-stable  
> **Tech Stack:** Laravel 12 · Inertia.js · React (JSX) · Tailwind CSS · Docker  
> **Dikemaskini:** 6 Mac 2026

---

## Legenda Status

| Ikon | Status |
|------|--------|
| ✅ | Siap |
| 🔧 | Dalam Pembangunan |
| 📋 | Dirancang |
| 💡 | Cadangan / Backlog |

---

## Panduan Versi (Versioning Guide)

> Setiap perubahan **WAJIB** disertai _version bump_ sebelum/selepas build.

| Jenis Perubahan | Bump | Contoh |
|-----------------|------|--------|
| Bug fix, typo, styling kecil | `patch` | `php artisan version:bump patch --notes="..."` |
| Ciri baharu, modul baharu, peningkatan fungsi | `minor` | `php artisan version:bump minor --notes="..."` |
| Breaking change, migrasi besar, rewrite | `major` | `php artisan version:bump major --notes="..."` |

**Aliran kerja wajib:**
1. Buat perubahan kod
2. `docker exec saf_app npm run build`
3. `docker exec saf_app php artisan version:bump {type} --notes="Penerangan ringkas"`
4. Kemaskini `ROADMAP.md` jika berkaitan

---

## Fasa 1 — Asas Sistem (Foundation) ✅

> Infrastruktur teras, autentikasi, dan kerangka UI.

| # | Modul | Status | Catatan |
|---|-------|--------|---------|
| 1.1 | Projek setup (Laravel + Inertia + React + Tailwind) | ✅ | Docker (PHP 8.3 + Node 20), Vite 7 |
| 1.2 | Autentikasi (Login, Register, Forgot/Reset Password) | ✅ | Laravel Breeze |
| 1.3 | Email Verification | ✅ | Via Breeze scaffolding |
| 1.4 | Sidebar Layout (Collapsible + Secondary Sidebar) | ✅ | Duralux CRM-style, localStorage persist |
| 1.5 | Footer | ✅ | Uppercase Duralux-style |
| 1.6 | Flaticon UIcons Integration | ✅ | CDN `fi fi-rr-*` regular-rounded |
| 1.7 | Profile Management (Edit, Update, Delete Account) | ✅ | Breeze default → **Dinaiktaraf v1.3.0** |
| 1.8 | Activity Logging Trait | ✅ | `LogsActivity` trait, login/logout listeners |

---

## Fasa 2 — Pengurusan & Tetapan (Admin & Settings) ✅

> Pengurusan pengguna dan konfigurasi sistem.

| # | Modul | Status | Catatan |
|---|-------|--------|---------|
| 2.1 | User Management (List, Toggle Status, Update Role) | ✅ | RBAC `permission:users.view` (dinaiktaraf Fasa 3) |
| 2.2 | Activity Logs Page | ✅ | View semua aktiviti sistem |
| 2.3 | Settings — General (Font, Timezone, Favicon, Logo) | ✅ | Upload file, 10 Google Fonts, 16 timezone |
| 2.4 | Settings — Backup & Restore | ✅ | Export/import JSON |
| 2.5 | Settings — Theme (Appearance, Colors, Layout) | ✅ | 14 color presets, light/dark mode, density |
| 2.6 | Settings — Version & Auto-Versioning | ✅ | SemVer, `version:bump` artisan command |
| 2.7 | Version History (Accordion UI) | ✅ | Timeline, release notes, upgrade path |

---

## Fasa 3 — Pengurusan Pengguna Lanjutan (Advanced User Management) ✅

> Kawalan akses lebih terperinci dan pengurusan pengguna yang lebih lengkap. _(v1.1.0)_

| # | Modul | Status | Catatan |
|---|-------|--------|---------|
| 3.1 | CRUD Pengguna Penuh (Create, Edit, Delete) | ✅ | Form tambah/edit, soft delete, restore, force delete |
| 3.2 | Roles & Permissions (RBAC) | ✅ | Jadual `roles`, `permissions`, `role_permission`, `role_user` |
| 3.3 | Assign Permissions ke Role | ✅ | Checkbox matrix UI, grouped by module |
| 3.4 | Assign Role ke Pengguna | ✅ | Multiple roles per user, checkbox selection |
| 3.5 | Middleware Authorization Dinamik | ✅ | `CheckPermission` middleware, dot notation (`users.view`) |
| 3.6 | User Profile Avatar Upload | ✅ | Upload/remove, `public` disk, `avatars/` directory |
| 3.7 | User Import/Export (CSV) | ✅ | Bulk import CSV, export CSV |
| 3.8 | User Activity Timeline | ✅ | Per-user activity feed dengan action icons, properties diff, IP |

---

## Fasa 4 — Dashboard & Analitik (Dashboard & Analytics) ✅

> Dashboard interaktif dengan widget dan carta. _(v1.4.0)_

| # | Modul | Status | Catatan |
|---|-------|--------|--------|
| 4.1 | Dashboard Widget — Statistik Pengguna | ✅ | Jumlah, aktif, suspended, baru hari ini/minggu/bulan, dipadam |
| 4.2 | Dashboard Widget — Carta Aktiviti (7/30 hari) | ✅ | Area chart (Recharts), toggle 7H/30H, pecahan pie chart |
| 4.3 | Dashboard Widget — Login Terkini | ✅ | 10 login terakhir, avatar, browser, IP, masa relatif |
| 4.4 | Dashboard Widget — System Health | ✅ | Cakera %, DB size, storan, queue, cache driver, PHP/Laravel ver |
| 4.5 | Dashboard Customizable Layout | 💡 | Drag & drop widget, simpan susun atur per user |
| 4.6 | Dashboard Widget — Quick Actions | ✅ | 6 shortcut, permission-aware, ikon warna |
| 4.7 | Dashboard Widget — Pengguna Teraktif | ✅ | Top 5, 30 hari, progress bar ranking |
| 4.8 | Dashboard Widget — Taburan Peranan | ✅ | Role distribution bar, warna dinamik |
| 4.9 | Dashboard Widget — Aktiviti Terkini | ✅ | 8 aktiviti terakhir, ikon mengikut jenis, link ke log penuh |

---

## Fasa 5 — Notifikasi & Komunikasi (Notifications & Communication) ✅

> Sistem notifikasi dalaman dan integrasi e-mel. _(v1.5.1)_

| # | Modul | Status | Catatan |
|---|-------|--------|--------|
| 5.1 | Sistem Notifikasi Dalaman (In-App) | ✅ | Bell icon + dropdown, mark as read, mark all read, delete |
| 5.2 | Notifikasi Real-Time (Broadcasting) | ✅ | Laravel Reverb + Echo, private channel, toast notifications |
| 5.3 | E-mel Notifikasi (Mail Channel) | ✅ | GeneralNotification + AnnouncementNotification (mail channel) |
| 5.4 | Notification Preferences | ✅ | Toggle in-app, email, email announcements per user |
| 5.5 | Announcement / Bulletin Board | ✅ | CRUD, priority (low/normal/high/urgent), target roles, pin, expires |
| 5.6 | Audit Trail E-mel | ✅ | EmailLog model, auto-log sent emails, search/filter, cleanup |

---

## Fasa 6 — Keselamatan & Penyelenggaraan (Security & Maintenance) ✅

> Ciri-ciri keselamatan tambahan dan penyelenggaraan sistem.

| # | Modul | Status | Catatan |
|---|-------|--------|----------|
| 6.1 | Two-Factor Authentication (2FA) | ✅ | TOTP pure-PHP, QR code, recovery codes, challenge flow |
| 6.2 | Login Attempt Throttling & Lockout | ✅ | LoginAttempt model, configurable max attempts & lockout |
| 6.3 | Session Management | ✅ | View/revoke active sessions, password confirmation |
| 6.4 | IP Whitelist / Blacklist | 💡 | Ditangguhkan — boleh tambah kemudian |
| 6.5 | Password Policy Configuration | ✅ | Min length, complexity toggles, expiry, history |
| 6.6 | Database Backup Management | ✅ | mysqldump, download, delete, file listing |
| 6.7 | Maintenance Mode Page | ✅ | Custom page, bypass token, admin bypass, middleware |
| 6.8 | System Health Check Endpoint | ✅ | `/health` JSON + auth page — DB, cache, storage, queue, disk, PHP, memory |
| 6.9 | Security Headers & CSP | ✅ | SecurityHeaders middleware — XSS, HSTS, frame, referrer |

---

## Fasa 7 — Tema & UI Lanjutan (Advanced UI/UX) ✅

> Penggunaan tema secara global dan peningkatan pengalaman pengguna.

| # | Modul | Status | Catatan |
|---|-------|--------|----------|
| 7.1 | Apply Theme Settings Secara Global | ✅ | ThemeProvider + CSS vars, 14 palet warna, Tailwind `primary-*` _(v1.2.0)_ |
| 7.2 | Sidebar Kanan (Right Panel / Quick View) | 💡 | Ditangguhkan — boleh tambah kemudian |
| 7.3 | Breadcrumb Navigation | ✅ | Breadcrumb component, auto-generated on all pages |
| 7.4 | Command Palette (Ctrl+K) | ✅ | VS Code-style fuzzy search, keyboard nav, permission-aware |
| 7.5 | Toast Notification System | ✅ | ToastProvider + useToast hook, flash auto-consumer, 4 types |
| 7.6 | Loading Skeleton & Transitions | ✅ | Skeleton components (Card/Table/List/Stats), PageTransition bar, fade-in-up |
| 7.7 | Responsive Mobile Optimization | ✅ | MobileBottomNav, safe-area-bottom, mobile-friendly padding |
| 7.8 | Multi-Language (i18n) | 💡 | Ditangguhkan — boleh tambah kemudian |
| 7.9 | Keyboard Shortcuts | ✅ | Ctrl+K command palette includes keyboard nav |

---

## Fasa 8 — Modul Perniagaan (Business Modules) 💡

> Modul tambahan bergantung kepada domain perniagaan SAF.

| # | Modul | Status | Catatan |
|---|-------|--------|---------|
| 8.1 | Modul Inventori / Aset | 💡 | CRUD aset, kategori, lokasi, QR code |
| 8.2 | Modul Dokumen / Fail | 💡 | Upload, kategori, versioning, share link |
| 8.3 | Modul Aduan / Tiket | 💡 | Submit, assign, status tracking, SLA |
| 8.4 | Modul Kalendar / Acara | 💡 | Event CRUD, reminder, integrasi FullCalendar |
| 8.5 | Modul Laporan (Report Generator) | 💡 | Export PDF/Excel, template laporan |
| 8.6 | Modul Borang Dinamik (Form Builder) | 💡 | Drag & drop form builder, submission list |

---

## Fasa 9 — API & Integrasi (API & Integrations) 💡

> API luaran dan integrasi pihak ketiga.

| # | Modul | Status | Catatan |
|---|-------|--------|---------|
| 9.1 | RESTful API (Sanctum Token Auth) | 💡 | API endpoints untuk mobile/external |
| 9.2 | API Rate Limiting & Versioning | 💡 | `/api/v1/`, throttle per user |
| 9.3 | Webhook System | 💡 | Outbound webhooks untuk event tertentu |
| 9.4 | OAuth2 / SSO (Single Sign-On) | 💡 | Login via Google, Azure AD, LDAP |
| 9.5 | API Documentation (Auto-generated) | 💡 | Swagger / Scribe |

---

## Fasa 10 — DevOps & Production Readiness 💡

> Persediaan untuk deployment ke production.

| # | Modul | Status | Catatan |
|---|-------|--------|---------|
| 10.1 | CI/CD Pipeline (GitHub Actions) | 💡 | Auto test, build, deploy |
| 10.2 | Automated Testing Suite | 📋 | Feature & Unit tests, min 80% coverage |
| 10.3 | Error Monitoring (Sentry / Flare) | 💡 | Real-time error tracking |
| 10.4 | Performance Monitoring | 💡 | Laravel Telescope / Debugbar (dev), New Relic (prod) |
| 10.5 | Docker Production Config | 💡 | Multi-stage build, nginx, SSL |
| 10.6 | Auto-Scaling & Load Balancing | 💡 | Horizontal scaling, Redis session/cache |
| 10.7 | Database Migration Strategy | 📋 | Zero-downtime migration, rollback plan |

---

## Ringkasan Keutamaan

```
Fasa 1    ████████████████████  v1.0.0 — SIAP — Asas sistem kukuh
Fasa 2    ████████████████████  v1.0.0 — SIAP — Tetapan & pengurusan
Fasa 3    ████████████████████  v1.1.0 — SIAP — RBAC & User CRUD
Tema 7.1  ████████████████████  v1.2.0 — SIAP — Tema global diaplikasi
Profil    ████████████████████  v1.3.0 — SIAP — Profil dinaiktaraf
Fasa 4    ████████████████████  v1.4.0 — SIAP — Dashboard & Analitik
Fasa 5    ████████████████████  v1.5.0 — SIAP — Notifikasi & Komunikasi
Fasa 6    ████████████████████  v1.6.0 — SIAP — Keselamatan & Penyelenggaraan
Fasa 7    ████████████████████  v1.7.0 — SIAP — UI/UX lanjutan
Sukan A   ████████████████████  v1.8.0 — SIAP — Fakulti, Sukan & Edisi
Sukan B   ████████████████████  v1.9.0 — SIAP — Pendaftaran & Kelulusan
Sukan C   ████████████████████  v1.10.1 — SIAP — Jadual, Undian & Keputusan
Sukan D   ████████████████████  v1.11.0 — SIAP — Pungutan Pingat & Playoff
Sukan E   ████████████████████  v1.12.1 — SIAP — Dashboard & Paparan Umum
Fasa 8    ░░░░░░░░░░░░░░░░░░░░  Modul perniagaan (ikut keperluan)
Fasa 9    ░░░░░░░░░░░░░░░░░░░░  API & integrasi
Fasa 10   ░░░░░░░░░░░░░░░░░░░░  DevOps & production
```

---

## Sejarah Versi

| Versi | Tarikh | Jenis | Penerangan |
|-------|--------|-------|------------|
| v1.0.0 | 27 Feb 2026 | — | Release awal — Fasa 1 & 2 siap |
| v1.1.0 | 27 Feb 2026 | minor | Fasa 3 — RBAC, CRUD pengguna, roles & permissions |
| v1.2.0 | 27 Feb 2026 | minor | Tema global — ThemeProvider, 14 palet, CSS vars |
| v1.3.0 | 27 Feb 2026 | minor | Profil dinaiktaraf — Avatar, tab, gradient header |
| v1.4.0 | 27 Feb 2026 | minor | Fasa 4 — Dashboard & Analitik, 9 widget, Recharts |
| v1.5.0 | 27 Feb 2026 | minor | Fasa 5 — Notifikasi & Komunikasi, bell icon, announcements CRUD, preferences |
| v1.6.0 | 28 Feb 2026 | minor | Fasa 6 — Keselamatan & Penyelenggaraan: 2FA, login throttling, session mgmt, password policy, backups, maintenance mode, health check, security headers |
| v1.7.0 | 28 Feb 2026 | minor | Fasa 7 — UI/UX Lanjutan: Breadcrumb, Command Palette (Ctrl+K), Toast system, Skeleton loaders, PageTransition bar, Mobile bottom nav |
| v1.8.0 | 2 Mac 2026 | minor | Sukan Fasa A — Fakulti, Sukan & Edisi: CRUD faculties, sports (23 sukan, 2 fasa), editions, peranan fakulti (manager, dean), ResolvesFaculty trait |
| v1.9.0 | 3 Mac 2026 | minor | Sukan Fasa B — Pendaftaran & Kelulusan: Participation (pemilihan sukan), Athletes & Officials CRUD, Dean approval flow, PDF export (DomPDF) |
| v1.10.0 | 4 Mac 2026 | minor | Sukan Fasa C — Jadual & Keputusan: Matches, league draw, auto-generate round-robin + knockout placeholders, match results, standings, slug URL sukan |
| v1.10.1 | 5 Mac 2026 | patch | Fasa C polish — Fixture-list UI (BBC Sport style), ResetScheduleButton, FacultyBadge, ResultInputModal dengan scorers, improved standings calculation |
| v1.11.0 | 5 Mac 2026 | minor | Sukan Fasa D — Pungutan Pingat & Playoff: Medal Tally (leaderboard, podium, sport breakdown), auto-advance knockout, bracket view, configurable point system |
| v1.11.1 | 5 Mac 2026 | patch | Fix Dashboard chart rendering error (ResponsiveContainer -1 dimensions during Inertia page transition) |
| v1.12.0 | 5 Mac 2026 | minor | Sukan Fasa E — Dashboard Widgets (Manager/Dean/Admin), Export Medal Tally PDF, Public Scoreboard, Public Home Portal, Public Results, Match & Medal Notifications, Bracket View Polish, Results PDF Bracket Diagram, English Localisation |
| v1.12.1 | 6 Mac 2026 | patch | Public Lookup (My Schedule), icon rendering fix, VERSIONING.md & ROADMAP.md & README.md kemaskini |

---

## Nota

- **Fasa 6** (Keselamatan) SIAP v1.6.0 — 2FA, login throttling, session management, password policy, backups, maintenance, health check, security headers.
- **Fasa 7** (UI/UX) SIAP v1.7.0 — Breadcrumb, Command Palette, Toast, Skeleton, PageTransition, Mobile bottom nav.
- **Sukan Fasa A** SIAP v1.8.0 — Fakulti (7 UTeM), Sukan (23 sukan), Edisi, peranan fakulti. Rujuk `VERSIONING.md` untuk butiran.
- **Sukan Fasa B** SIAP v1.9.0 — Pendaftaran, Atlet & Pegawai, Kelulusan Dekan, PDF Export.
- **Sukan Fasa C** SIAP v1.10.1 — Jadual perlawanan, undian liga, auto-generate round-robin + knockout, keputusan, kedudukan liga.
- **Sukan Fasa D** SIAP v1.11.0 — Pungutan Pingat (medal tally, leaderboard, podium), auto-advance knockout, bracket view, configurable point system.
- **Sukan Fasa E** SIAP v1.12.1 — Dashboard widgets (Manager/Dean/Admin medal & match), Public Home Portal (`/`), Public Scoreboard (`/scoreboard`, 4 tab), Public Results (`/scoreboard/results`), Public Lookup / My Schedule (`/lookup`), Export Medal Tally PDF, notifikasi perlawanan & pingat, bracket view polish (SVG connectors), bracket diagram dalam Results PDF, penyetempatan bahasa Inggeris.
- **Setiap perubahan WAJIB disertai version bump** — rujuk Panduan Versi di atas.
- **Fasa 8** bergantung kepada domain perniagaan — tambah/buang modul ikut keperluan sebenar SAF.
- Pelan pembangunan modul sukan didokumenkan secara terperinci dalam `VERSIONING.md`.
- Roadmap ini bersifat _living document_ — kemaskini mengikut keperluan dan keutamaan semasa.
