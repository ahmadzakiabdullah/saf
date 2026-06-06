# 🏆 SAF — Pelan Pembangunan Modul Sukan Antara Fakulti

> **Sistem:** Pendaftaran Sukan Antara Fakulti  
> **Versi Semasa:** v1.12.1-stable  
> **Dikemaskini:** 6 Mac 2026  
> **Tech Stack:** Laravel 12 · Inertia.js · React · Tailwind CSS · Docker

---

## Gambaran Keseluruhan

Modul sukan dibangunkan secara **berfasa** bermula dari entiti asas (fakulti, sukan, edisi) sehingga ke modul lanjutan (perlawanan, keputusan, pingat). Setiap fasa menghasilkan satu version bump `minor`.

```
Fasa A → Fakulti, Sukan & Edisi           (v1.8.0) ✅
Fasa B → Pendaftaran & Kelulusan           (v1.9.0) ✅
Fasa C → Jadual & Keputusan               (v1.10.0) ✅
Fasa D → Kedudukan & Pingat               (v1.11.0) ✅
Fasa E → Dashboard, Portal Awam & Keputusan  (v1.12.0) ✅
```

---

## Fasa A — Fakulti, Sukan & Edisi (v1.8.0) ✅

> Entiti asas yang diperlukan oleh semua modul lain.

### A1: Modul Fakulti (Faculties) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| A1.1 | Migration `faculties` | ✅ | id, name, code, short_name, logo, color, manager_id, phone, email, status, timestamps |
| A1.2 | Model `Faculty` | ✅ | Relationships: manager (belongsTo User), users (hasMany) |
| A1.3 | `FacultyController` | ✅ | index, create, store, edit, update, destroy |
| A1.4 | Routes `faculties.*` | ✅ | Resource routes + assign manager |
| A1.5 | Frontend — Index | ✅ | Senarai fakulti, StatCard, carian |
| A1.6 | Frontend — Create/Edit | ✅ | Form: nama, kod, singkatan, logo, warna, pengurus, status |
| A1.7 | Seeder `FacultySportSeeder` | ✅ | 7 fakulti UTeM |
| A1.8 | Permissions | ✅ | `faculties.view`, `faculties.create`, `faculties.edit`, `faculties.delete` |
| A1.9 | Sidebar Menu | ✅ | Menu "Faculties" dengan ikon |

### A2: Modul Sukan (Sports) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| A2.1 | Migration `sports` | ✅ | id, name, icon, category (male/female/mixed), max_players, quota_male, quota_female, managers, description, venue, status, phase, timestamps |
| A2.2 | Model `Sport` | ✅ | Scopes: active, search, category |
| A2.3 | `SportController` | ✅ | index, create, store, edit, update, destroy |
| A2.4 | Routes `sports.*` | ✅ | Resource routes |
| A2.5 | Frontend — Index | ✅ | Senarai sukan, filter kategori |
| A2.6 | Frontend — Create/Edit | ✅ | Form: nama, ikon, kategori, kuota, fasa |
| A2.7 | Seeder `FacultySportSeeder` | ✅ | 14 sukan Fasa 1 + 9 sukan Fasa 2 (23 jumlah) |
| A2.8 | Permissions | ✅ | `sports.view`, `sports.create`, `sports.edit`, `sports.delete` |

### A3: Modul Edisi (Editions) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| A3.1 | Migration `editions` | ✅ | id, name, year, theme, logo, start_date, end_date, registration_start, registration_end, status (upcoming/active/completed), description, timestamps |
| A3.2 | Model `Edition` | ✅ | Scopes: active, search. Helpers: current(), is_registration_open |
| A3.3 | `EditionController` | ✅ | index, create, store, edit, update, destroy, setActive |
| A3.4 | Routes `editions.*` | ✅ | Resource routes + set-active |
| A3.5 | Frontend — Index | ✅ | Senarai edisi, filter status, StatCard |
| A3.6 | Frontend — Create/Edit | ✅ | Form: nama, tahun, tema, logo, tarikh, status |
| A3.7 | Permissions | ✅ | `editions.view`, `editions.create`, `editions.edit`, `editions.delete` |

### A4: Peranan Fakulti ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| A4.1 | Role `faculty-manager` | ✅ | Pengurus fakulti — urus pendaftaran sukan |
| A4.2 | Role `faculty-dean` | ✅ | Dekan fakulti — luluskan/tolak penyertaan |
| A4.3 | `faculty_id` pada Users | ✅ | Setiap user boleh di-assign ke fakulti |
| A4.4 | `ResolvesFaculty` trait | ✅ | Admin boleh tukar konteks fakulti, user biasa terikat fakulti sendiri |

---

## Fasa B — Pendaftaran & Kelulusan (v1.9.0) ✅

> Pendaftaran penyertaan sukan oleh fakulti, pendaftaran atlet & pegawai, dan kelulusan oleh dekan.

### B1: Pemilihan Sukan / Participations ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| B1.1 | Migration `participations` | ✅ | faculty_id, edition_id, sport_id, slug, status (draft/submitted/approved/rejected), remarks, submitted_by, approved_by, timestamps |
| B1.2 | Model `Participation` | ✅ | Relationships: faculty, edition, sport, athletes, officials. Route binding via slug |
| B1.3 | `ParticipationController` | ✅ | index (Sport Selection), register (manage athletes/officials), submit, withdraw |
| B1.4 | Routes `participations.*` | ✅ | index, register, store-athlete/official, destroy-athlete/official, submit |
| B1.5 | Frontend — Sport Selection (Index) | ✅ | Grid sukan mengikut fasa, status pemilihan, FacultySelector untuk admin |
| B1.6 | Frontend — Register | ✅ | Form daftar atlet & pegawai dalam satu halaman |
| B1.7 | Unique constraint | ✅ | `faculty_id + edition_id + sport_id` — satu entri per fakulti-edisi-sukan |
| B1.8 | Seeder `ParticipationSeeder` | ✅ | Data dummy 70-100% sukan per fakulti, status rawak |

### B2: Pendaftaran Atlet & Pegawai ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| B2.1 | Migration `athletes` | ✅ | participation_id, name, matric_no, gender, phone, email, ic_number, status (active/reserve/withdrawn), notes |
| B2.2 | Migration `officials` | ✅ | participation_id, name, position, phone, email, ic_number, notes |
| B2.3 | Model `Athlete` | ✅ | BelongsTo participation |
| B2.4 | Model `Official` | ✅ | BelongsTo participation |
| B2.5 | CRUD atlet dalam registration | ✅ | Tambah/padam atlet ikut kuota sukan (quota_male, quota_female) |
| B2.6 | CRUD pegawai dalam registration | ✅ | Tambah/padam pegawai ikut had managers |
| B2.7 | Validasi kuota | ✅ | `isRegistrationComplete()` — semak kuota dipenuhi sebelum submit |
| B2.8 | Seeder `AthleteOfficialSeeder` | ✅ | Data dummy atlet & pegawai mengikut kuota untuk semua participation approved |

### B3: Kelulusan Dekan (Approvals) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| B3.1 | `ApprovalController` | ✅ | index, show, approve, reject, approveAll, exportPdf, exportConfirmation |
| B3.2 | Routes `approvals.*` | ✅ | view, approve, reject, approve-all, export-pdf, export-confirmation |
| B3.3 | Frontend — Approval Index | ✅ | Senarai penyertaan mengikut fakulti, filter status, StatCard |
| B3.4 | Frontend — Approval Show | ✅ | Paparan senarai atlet & pegawai (read-only) |
| B3.5 | Admin boleh approve/reject | ✅ | Admin bertindak bagi pihak dekan mana-mana fakulti |
| B3.6 | Approve All | ✅ | Luluskan semua pending submissions sekaligus |
| B3.7 | Export PDF pendaftaran | ✅ | PDF senarai atlet & pegawai per sukan (DomPDF) |
| B3.8 | Export PDF pengesahan | ✅ | PDF senarai pengesahan penyertaan sukan (Sports Participation Confirmation) |
| B3.9 | Permissions | ✅ | `approvals.view`, `approvals.approve`, `approvals.reject` |

### B4: Modul Pendaftaran (Faculty View) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| B4.1 | Frontend — Registrations Index | ✅ | Paparan pendaftaran dari perspektif fakulti |
| B4.2 | Permissions | ✅ | `registrations.view`, `registrations.create`, `registrations.edit`, `registrations.submit` |

### Aliran Pendaftaran:

```
Pengurus Fakulti → Pilih Sukan → Daftar Atlet & Pegawai → Submit
        ↓
Dekan / Admin → Semak → Luluskan ✅ / Tolak ❌ (dengan sebab)
        ↓
Fakulti boleh kemaskini & hantar semula jika ditolak
```

---

## Fasa C — Jadual Perlawanan & Keputusan (v1.10.0) ✅

> Penjadualan perlawanan, undian liga, auto-generate round-robin, dan rekod keputusan.

### C1: Perlawanan (Matches) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C1.1 | Migration `matches` | ✅ | id, edition_id, sport_id, format (single_group/two_group), round (group/semi_final/final/third_place), group_name, match_number, faculty_a_id, faculty_b_id, match_date, match_time, venue, court, status (scheduled/live/completed/postponed/cancelled), referee, notes, timestamps |
| C1.2 | Model `GameMatch` | ✅ | Table `matches`. Relationships: edition, sport, facultyA, facultyB, result. Route binding via `Route::model('match', GameMatch::class)` |
| C1.3 | `MatchController` | ✅ | index, create, store, edit, update, destroy, storeResult, results, saveDraw, autoGenerate |
| C1.4 | Routes `matches.*` | ✅ | index, results, create, store, save-draw, auto-generate, edit, update, store-result, destroy |
| C1.5 | Frontend — Index (Competition Dashboard) | ✅ | Sport-centric — LeagueCard grid, pilih sukan → paparan penuh: undian, jadual, keputusan. URL guna slug sukan (cth: `?sport=badminton-mixed`) |
| C1.6 | Frontend — Create/Edit | ✅ | Pilih pasukan, tarikh, masa, tempat, gelanggang, pusingan, kumpulan |
| C1.7 | Frontend — Match Row (Fixture-list) | ✅ | Paparan gaya BBC Sport — baris penuh: [Status] [Pasukan A nama → logo] [Skor/Masa] [logo → Pasukan B nama] [Aksi hover] |
| C1.8 | Sidebar Menu | ✅ | Menu "Competition" → sub-menu Matches & Results |
| C1.9 | Permissions | ✅ | `matches.view`, `matches.create`, `matches.edit`, `matches.manage-results` |

### C2: Undian Liga (League Draw) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C2.1 | Migration `add_draw_columns_to_participations` | ✅ | Tambah `group_name` (A/B/null) dan `draw_position` pada jadual participations |
| C2.2 | `LeagueDrawPanel` component | ✅ | Edit mode: assign fakulti ke Kumpulan A/B, susun kedudukan undian. Read-only mode: papar undian + jadual liga |
| C2.3 | `saveDraw()` endpoint | ✅ | POST `/matches/save-draw` — simpan undian kumpulan dan kedudukan |
| C2.4 | Undian wajib sebelum auto-generate | ✅ | Auto-generate hanya aktif selepas undian lengkap (`drawComplete` flag) |

### C3: Auto-Generate Jadual ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C3.1 | `autoGenerate()` endpoint | ✅ | POST `/matches/auto-generate` — jana jadual round-robin ikut susunan undian. Format dua kumpulan (≥6 pasukan) turut menjana placeholder separuh akhir, tempat ketiga & akhir |
| C3.2 | `AutoGeneratePanel` component | ✅ | Input tarikh & tempat, butang generate. Hanya dipapar jika undian siap DAN tiada matches lagi |
| C3.3 | Pre-fill venue | ✅ | Venue auto-isi dari data sukan |
| C3.4 | `ResetScheduleButton` component | ✅ | Butang reset (merah) di header — papar hanya bila matches sudah ada. Confirmation modal dengan taip `RESET` untuk keselamatan |

### C4: Keputusan (Results) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C4.1 | Migration `match_results` | ✅ | id, match_id, faculty_a_score, faculty_b_score, winner_faculty_id, is_draw, extra_data (JSON), recorded_by, timestamps. Unique constraint pada match_id |
| C4.2 | Model `MatchResult` | ✅ | Relationships: match, winner, recordedBy |
| C4.3 | Frontend — Results page | ✅ | Halaman rekod keputusan — `ResultInputModal` untuk masukkan skor, `MatchResultRow` untuk paparan |
| C4.4 | `storeResult()` endpoint | ✅ | POST `/matches/{match}/result` — rekod skor, auto-tetapkan pemenang/seri, auto-update status match → completed |

### C5: Kedudukan Liga (League Standings) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C5.1 | `calculateStandings()` | ✅ | Kira P, W, D, L, GF, GA, GD, Pts automatik dari match results. Seed semua pasukan undian walaupun 0 perlawanan |
| C5.2 | `StandingsTable` component | ✅ | Jadual kedudukan per kumpulan — digabungkan dalam LeagueDrawPanel |
| C5.3 | FacultyBadge component | ✅ | Logo fakulti dengan fallback initial. Saiz: sm (h-9 w-9), md (h-10 w-10), lg (h-14 w-14). Guna `object-contain` |

### C6: URL Slug Sukan ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C6.1 | `getSlugAttribute()` pada `Sport` model | ✅ | Jana slug dari `name + category` menggunakan `Str::slug()` — cth: `badminton-mixed`, `football-male` |
| C6.2 | Resolve sport by slug di `MatchController` | ✅ | `index()` dan `results()` resolve sukan via slug. Backward compatible — fallback ke ID jika slug tidak ditemui |
| C6.3 | Frontend guna slug untuk navigasi | ✅ | `selectSport()` hantar slug ke URL. LeagueCard dan Results guna `league.slug` |
| C6.4 | Slug dihantar dalam semua sport data | ✅ | `leagues`, `selectedSport`, `sports` — semua sertakan field `slug` |

### C7: Kawalan Auto-Generate & Reset Schedule ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C7.1 | Auto-generate hanya bila tiada matches | ✅ | `AutoGeneratePanel` tersembunyi selepas schedule dijana — elak padam data secara tidak sengaja |
| C7.2 | `ResetScheduleButton` component | ✅ | Butang merah "Reset Schedule" di header bar — hanya papar bila matches sudah ada dan draw lengkap |
| C7.3 | Confirmation modal dengan safeguard | ✅ | Amaran merah, user mesti taip `RESET` sebelum boleh confirm. Guna semula `autoGenerate()` endpoint |

### C8: Pingat Liga Tunggal (Single League Medals) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| C8.1 | Medal position logic di `calculateStandings()` | ✅ | Apabila format `single_group` DAN semua perlawanan kumpulan selesai → #1 Emas, #2 Perak, #3 Gangsa |
| C8.2 | `leagueCompleted` flag | ✅ | Backend hantar flag `leagueCompleted` ke frontend untuk kedua-dua Index dan Results |
| C8.3 | Medal display di StandingsTable | ✅ | 🥇🥈🥉 gantikan nombor kedudukan, baris berwarna (kuning/kelabu/oren), label (Gold/Silver/Bronze) |
| C8.4 | "🏆 Final Standings" header | ✅ | Header jadual bertukar kepada "Final Standings" dengan gradient dan badge "Completed" apabila liga selesai |
| C8.5 | Medal display di LeagueDrawPanel | ✅ | Inline league table dalam Index juga papar pingat bila liga tunggal selesai |

### C9: Export PDF Keputusan (Results PDF) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|-----------|
| C9.1 | Method `exportResults()` di MatchController | ✅ | Muat data sukan, edisi, standings, perlawanan — generate PDF via DomPDF |
| C9.2 | Blade template `pdf/results.blade.php` | ✅ | Header universiti + logo, info sukan, jadual kedudukan (medal highlighting), keputusan perlawanan per pusingan, footer timestamp |
| C9.3 | Helper `getLogoBase64()` | ✅ | Convert logo dari storage ke base64 data URI untuk DomPDF |
| C9.4 | Route `matches.export-results` | ✅ | `GET /matches/results/export-pdf?sport={slug}` — preview (stream) atau download |
| C9.5 | Butang Export PDF di Results.jsx | ✅ | Butang merah "Export PDF" di header, muncul bila sukan dipilih, buka PDF dalam tab baru |

### Deliverables Fasa C:
- [x] 2 migration files (`matches` + `match_results`, `add_draw_columns_to_participations`)
- [x] 2 models (`GameMatch`, `MatchResult`)
- [x] 1 controller (`MatchController` — 11 methods incl. exportResults)
- [x] 4 frontend pages (Index, Create, Edit, Results)
- [x] 1 Blade template (`pdf/results.blade.php` — export PDF keputusan)
- [x] 9+ components (LeagueCard, StandingsTable, FacultyBadge, MatchRow, AutoGeneratePanel, ResetScheduleButton, LeagueDrawPanel, FlashMessage, ResultInputModal)
- [x] Undian liga (draw system) + auto-generate round-robin
- [x] Kedudukan liga dikira automatik dari keputusan
- [x] Pingat auto (Emas/Perak/Gangsa) untuk liga tunggal apabila semua perlawanan selesai
- [x] Export PDF keputusan & kedudukan per sukan (DomPDF)
- [x] URL mesra guna slug sukan (bukan ID numerik)
- [x] Kawalan keselamatan — auto-generate hanya bila tiada matches, reset memerlukan confirmation
- [x] Permissions: `matches.view`, `matches.create`, `matches.edit`, `matches.manage-results`
- [x] Sidebar menu "Competition" dengan sub-menu
- [x] Version bump → **v1.10.1**

---

## Fasa D — Pungutan Pingat & Playoff (v1.11.0) ✅

> Pungutan pingat, perlawanan kalah mati (knockout), dan auto-advance pasukan.

### D1: Pungutan Pingat (Medal Tally) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| D1.1 | Migration `medal_tallies` | ✅ | id, edition_id, faculty_id, gold, silver, bronze, total_points, timestamps. Unique constraint (edition_id, faculty_id) |
| D1.2 | Model `MedalTally` | ✅ | Relationships: edition, faculty. Accessor: total_medals. Method: recalculatePoints() menggunakan Setting |
| D1.3 | `MedalTallyController` | ✅ | index (leaderboard + sport breakdown), recalculate (auto-calculate dari semua keputusan sukan) |
| D1.4 | Frontend — Medal Tally | ✅ | Leaderboard dengan podium top 3, jadual penuh (sort: emas → perak → gangsa → mata), tab "By Sport" untuk pecahan per sukan |
| D1.5 | Logic mata | ✅ | Emas=3, Perak=2, Gangsa=1 (configurable via Settings). Butang "Recalculate" untuk admin |
| D1.6 | Permissions | ✅ | `medals.view` (semua user), `medals.manage` (admin sahaja) |
| D1.7 | Routes | ✅ | `GET /medals` (medals.index), `POST /medals/recalculate` (medals.recalculate) |
| D1.8 | Sidebar menu | ✅ | "Medal Tally" ditambah dalam sub-menu Competition |

### D2: Perlawanan Kalah Mati (Knockout / Playoff) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| D2.1 | Placeholder separuh akhir & akhir | ✅ | Sudah dijana oleh `autoGenerate()` dalam Fasa C (semi_final, third_place, final dengan `faculty_*_id = null`) |
| D2.2 | Auto-advance pasukan | ✅ | `autoAdvanceKnockout()` — selepas semua perlawanan kumpulan selesai, Winner A vs Runner-up B (Semi X), Winner B vs Runner-up A (Semi Y). Selepas kedua-dua semi selesai, Winner X vs Winner Y (Final), Loser X vs Loser Y (3rd Place) |
| D2.3 | Frontend — Bracket view | ✅ | Komponen `KnockoutBracket` — paparan visual Semi X/Y → Final + 3rd Place dengan connectors. Dipapar di Index.jsx dan Results.jsx |
| D2.4 | Edit knockout teams | ✅ | Admin boleh override/edit pasukan knockout secara manual melalui Edit Match yang sedia ada |

### D3: Medal Logic (Single Group vs Two Group) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| D3.1 | Single group medals | ✅ | Apabila semua perlawanan kumpulan selesai → kedudukan 1/2/3 = Emas/Perak/Gangsa |
| D3.2 | Two group medals | ✅ | Pemenang Final = Emas, Runner-up Final = Perak, Pemenang 3rd Place = Gangsa |
| D3.3 | Sport medal breakdown | ✅ | `getSportMedalBreakdown()` — senarai pingat per sukan untuk paparan tab "By Sport" |

### Deliverables Fasa D:
- [x] 2 migration files (`medal_tallies`, `add_medal_permissions`)
- [x] 1 model (`MedalTally`)
- [x] 1 controller (`MedalTallyController` — index, recalculate + 4 private helpers)
- [x] 1 frontend page (`Medals/Index.jsx` — Podium, Leaderboard, Sport Breakdown)
- [x] 2 components baru (KnockoutBracket, BracketMatchCard) di Index.jsx dan Results.jsx
- [x] Auto-advance knockout dari kedudukan kumpulan + keputusan separuh akhir
- [x] Auto-calculate medals dari keputusan akhir (recalculate)
- [x] Configurable point system via Settings (medal_gold_points, medal_silver_points, medal_bronze_points)
- [x] Permissions: `medals.view`, `medals.manage`
- [x] Sidebar menu "Medal Tally" dalam Competition
- [x] Version bump → **v1.11.0**

---

## Fasa E — Dashboard Sukan, Portal Awam & Keputusan (v1.12.0) ✅

> Widget dashboard sukan, portal utama awam, halaman keputusan, papan skor, notifikasi, eksport PDF, penambahbaikan visual, dan penyetempatan bahasa Inggeris.

### E1: Widget Dashboard Sukan ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E1.1 | `FacultyMedalWidget` component | ✅ | Widget pingat fakulti — paparan 🥇🥈🥉, jumlah pingat, mata, kedudukan. Digunakan di dashboard Pengurus & Dekan |
| E1.2 | `FacultyMatchWidget` component | ✅ | Widget perlawanan fakulti — W/D/L statistik, senarai perlawanan akan datang (5), keputusan terkini (5) |
| E1.3 | Dashboard Pengurus (Manager) | ✅ | Tambah `medalData` dan `matchData` di DashboardController → papar FacultyMedalWidget + FacultyMatchWidget |
| E1.4 | Dashboard Dekan (Dean) | ✅ | Sama seperti Pengurus — medalData + matchData dari DashboardController |
| E1.5 | Dashboard Admin — Medal Leaderboard | ✅ | Mini-leaderboard top 7 fakulti dengan logo, pingat, mata di halaman admin |
| E1.6 | Dashboard Admin — Match Overview | ✅ | Widget ringkasan perlawanan — jumlah, selesai, dijadualkan, petunjuk LIVE, progress bar |
| E1.7 | `ChartContainer` component | ✅ | Wrapper ResponsiveContainer yang defer render via `requestAnimationFrame` — cegah error dimensi -1 semasa transisi Inertia |
| E1.8 | 4 kaedah baru di DashboardController | ✅ | `getFacultyMedalData()`, `getFacultyMatchData()`, `getMedalTallyData()`, `getMatchOverview()` |

### E2: Paparan Umum (Public Scoreboard) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E2.1 | `ScoreboardController` | ✅ | Controller awam — 4 kaedah: `home()` (portal utama), `index()` (papan skor), `results()` (keputusan per sukan), `lookup()` (carian jadual). Query edisi aktif, pungutan pingat, perlawanan langsung, keputusan terkini, senarai sukan |
| E2.2 | Route `/scoreboard` | ✅ | Route awam (tiada auth) — `GET /scoreboard` → `scoreboard` |
| E2.3 | Frontend — `Scoreboard.jsx` | ✅ | Halaman penuh dengan 4 tab: Medal Tally, Live, Results, Sports. Sticky header, tab nav, responsive |
| E2.4 | Tab Medal Tally | ✅ | Leaderboard penuh, kad ringkasan (Emas/Perak/Gangsa/Jumlah), pecahan per sukan (toggle) |
| E2.5 | Tab Live | ✅ | Senarai perlawanan langsung dengan skor, pulse indicator, info tempat |
| E2.6 | Tab Results | ✅ | 10 keputusan terkini — pemenang dihighlight hijau |
| E2.7 | Tab Sports | ✅ | Grid sukan — nama, ikon, kategori, progress bar perlawanan (selesai/jumlah) |

### E3: Eksport PDF Pungutan Pingat ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E3.1 | Method `exportPdf()` di MedalTallyController | ✅ | Query pungutan pingat + pecahan sukan, generate PDF via DomPDF |
| E3.2 | Blade template `pdf/medal-tally.blade.php` | ✅ | Header UTeM, jadual keseluruhan (podium berwarna), pecahan sukan per sport, footer |
| E3.3 | Route `medals.export-pdf` | ✅ | `GET /medals/export-pdf` — preview (stream) atau download |
| E3.4 | Butang Export PDF di Medals/Index.jsx | ✅ | Butang putih "Export PDF" di header, muncul bila ada data pingat |

### E4: Notifikasi Perlawanan & Pingat ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E4.1 | Notifikasi keputusan perlawanan | ✅ | Selepas `storeResult()` → notify kedua-dua pengurus/dekan fakulti tentang skor |
| E4.2 | Notifikasi advance ke separuh akhir | ✅ | Selepas `tryAdvanceGroupToSemis()` → notify 4 pasukan yang layak ke Semi Final |
| E4.3 | Notifikasi advance ke final | ✅ | Selepas `tryAdvanceSemisToFinals()` → notify pemenang semi (Final) dan yang kalah (3rd Place) |
| E4.4 | Notifikasi pungutan pingat | ✅ | Selepas `recalculate()` → notify semua fakulti yang menang pingat (ringkasan Emas/Perak/Gangsa) |
| E4.5 | Helper `notifyFacultyManagers()` | ✅ | Kaedah generik — terima senarai faculty_id, title, body, type, url → dispatch `GeneralNotification` |

### E5: Penambahbaikan Visual Bracket ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E5.1 | `BracketMatchCard` diperemas | ✅ | Team row berasingan, ✓ checkmark untuk pemenang, 🏆/🥉 ikon untuk Final/3rd Place selesai |
| E5.2 | `BracketConnector` SVG | ✅ | Garis penghubung SVG dari Semi Finals ke Final/3rd Place menggantikan anak panah biasa |
| E5.3 | Badge "Completed" | ✅ | Badge hijau "Completed" di header bracket apabila semua perlawanan knockout selesai |
| E5.4 | Transition & hover | ✅ | `transition-all`, `hover:shadow-md`, `ring-1 ring-green-100` untuk match card |

### E6: Gambar Rajah Bracket dalam PDF Keputusan ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E6.1 | Section "Knockout Bracket" di `pdf/results.blade.php` | ✅ | Gambar rajah bracket menggunakan jadual HTML — Semi X/Y (kiri) → Final + 3rd Place (kanan) |
| E6.2 | Data `bracketData` di `exportResults()` | ✅ | Hantar data bracket (semi_x, semi_y, final, third_place) ke Blade template untuk format `two_group` |
| E6.3 | Highlighting pemenang & pingat | ✅ | Baris pemenang berwarna, 🥇 untuk pemenang Final, 🥉 untuk pemenang 3rd Place |

### E7: Portal Utama Awam (Public Home) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E7.1 | Method `home()` di ScoreboardController | ✅ | Query statistik (sukan, perlawanan, fakulti, pingat), pungutan pingat top 5, perlawanan langsung, keputusan terkini (5), perlawanan akan datang (5), pengumuman aktif |
| E7.2 | Route `/` → Public Home | ✅ | Route root ditukar dari Laravel Welcome ke `ScoreboardController@home`. Route awam tanpa auth |
| E7.3 | Frontend — `Public/Home.jsx` | ✅ | Landing page penuh — hero banner (nama edisi, statistik ringkas, CTA), pengumuman, perlawanan langsung, pungutan pingat top 5, keputusan terkini, pautan pantas, perlawanan akan datang, footer |
| E7.4 | Komponen: StatBadge, QuickLink, LivePulse | ✅ | Komponen kecil untuk hero stats, sidebar navigation, dan live indicator |
| E7.5 | Cross-linking | ✅ | Navigasi antara Home ↔ Scoreboard ↔ Results ↔ Login di header dan footer setiap halaman awam |

### E8: Halaman Keputusan Awam (Public Results) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E8.1 | Method `results()` di ScoreboardController | ✅ | Query sukan aktif, kedudukan liga (`calculateStandingsPublic`), perlawanan per sukan. Pilih sukan via query param `?sport=slug` |
| E8.2 | Route `/scoreboard/results` | ✅ | Route awam tanpa auth — `GET /scoreboard/results` → `scoreboard.results` |
| E8.3 | Frontend — `Public/Results.jsx` | ✅ | Halaman keputusan awam — grid pemilihan sukan (LeagueCard), kedudukan liga (StandingsTable), bracket knockout (KnockoutBracket), senarai perlawanan per pusingan/tarikh |
| E8.4 | Komponen: LeagueCard, StandingsTable, KnockoutBracket, BracketMatchCard, MatchResultRow | ✅ | Komponen penuh untuk paparan kedudukan, bracket visual dengan connector SVG, dan baris keputusan perlawanan |
| E8.5 | Medal badges dalam kedudukan | ✅ | 🥇🥈🥉 dalam StandingsTable & KnockoutBracket. MEDAL_CONFIG (Gold/Silver/Bronze) dengan warna |
| E8.6 | Kumpulan & pusingan | ✅ | Perlawanan dikumpul mengikut pusingan (round_label + group_name) dan tarikh. Sokongan unscheduled |

### E9: Penyetempatan Bahasa Inggeris (English Localisation) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E9.1 | `Public/Home.jsx` — terjemahan penuh | ✅ | Semua teks UI diterjemah BM → EN: hero, stats, nav, announcements, medal tally, results, quick links, upcoming, footer |
| E9.2 | `Public/Results.jsx` — terjemahan penuh | ✅ | Semua teks UI diterjemah BM → EN: nav, standings headers, bracket labels, medal labels, empty states, section headers, footer |
| E9.3 | `Scoreboard.jsx` — terjemahan penuh | ✅ | Semua teks UI diterjemah BM → EN: nav, medal summary cards, table headers, point system, toggle labels, live/results/sports tabs, footer |

### E10: Carian Jadual Awam — My Schedule (Public Lookup) ✅

| # | Tugasan | Status | Penerangan |
|---|---------|--------|------------|
| E10.1 | Method `lookup()` di ScoreboardController | ✅ | Carian atlet/pegawai melalui no. matrik atau no. IC. Pulangkan maklumat peribadi, sukan berdaftar, dan perlawanan fakulti |
| E10.2 | Route `/lookup` | ✅ | Route awam tanpa auth — `GET /lookup` → `lookup`. Nama route: `lookup` |
| E10.3 | Frontend — `Public/Lookup.jsx` | ✅ | Halaman carian awam — borang carian (matrik/IC), kad profil (logo fakulti, nama, peranan), senarai sukan berdaftar, bahagian perlawanan (live/upcoming/completed) |
| E10.4 | Komponen `MatchRow` dalam Lookup | ✅ | Baris perlawanan dengan penanda "(You)", ikon sukan, label pusingan, tempat/tarikh/masa, penunjuk Won/Lost/Draw |
| E10.5 | Status badge penyertaan | ✅ | Badge berwarna mengikut status participation (draft/submitted/approved/rejected) — guna PARTICIPATION_COLORS |
| E10.6 | Cross-linking My Schedule | ✅ | Pautan "My Schedule" ditambah pada header dan footer semua halaman awam (Home, Scoreboard, Results, Lookup) |

### Deliverables Fasa E:
- [x] 1 controller baru (`ScoreboardController` — 4 kaedah: home, index, results, lookup)
- [x] 4 frontend page baru (`Public/Home.jsx`, `Public/Results.jsx`, `Scoreboard.jsx`, `Public/Lookup.jsx` — semua awam, responsive)
- [x] 1 Blade template (`pdf/medal-tally.blade.php` — eksport PDF pingat)
- [x] 10+ komponen baru/diperemas (FacultyMedalWidget, FacultyMatchWidget, ChartContainer, BracketConnector, StatBadge, QuickLink, LeagueCard, StandingsTable, KnockoutBracket, MatchResultRow)
- [x] 9 kaedah baru (4 di DashboardController, exportPdf + notifyMedalWinners di MedalTallyController, notifyMatchResult + notifyFacultyManagers di MatchController, lookup di ScoreboardController)
- [x] Notifikasi real-time untuk keputusan, advance knockout, dan pingat
- [x] Portal utama awam (`/`) — hero, statistik, pengumuman, perlawanan langsung, pingat, keputusan, pautan pantas
- [x] Paparan umum tanpa login (`/scoreboard`) — 4 tab: Medal Tally, Live, Results, Sports
- [x] Halaman keputusan awam (`/scoreboard/results`) — kedudukan, bracket, perlawanan per sukan
- [x] Carian jadual awam (`/lookup`) — carian atlet/pegawai via matrik/IC, senarai sukan, perlawanan
- [x] Eksport PDF pungutan pingat
- [x] Gambar rajah bracket dalam PDF keputusan
- [x] Widget dashboard sukan untuk Pengurus, Dekan dan Admin
- [x] Penyetempatan bahasa Inggeris — semua halaman awam dalam English
- [x] Cross-linking antara semua halaman awam (Home ↔ Scoreboard ↔ Results ↔ My Schedule ↔ Login)
- [x] Version bump → **v1.12.1**

---

## Ringkasan Database

```
faculties
    ├── participations (+ group_name, draw_position)
    │       ├── athletes
    │       └── officials
    └── matches (as faculty_a / faculty_b)
            └── match_results

sports
    ├── participations
    └── matches

editions
    ├── participations
    ├── matches
    └── medal_tallies (Fasa D)
```

---

## Ringkasan Permissions

| Modul | Permissions | Status |
|-------|------------|--------|
| Faculties | `faculties.view` · `faculties.create` · `faculties.edit` · `faculties.delete` | ✅ |
| Sports | `sports.view` · `sports.create` · `sports.edit` · `sports.delete` | ✅ |
| Editions | `editions.view` · `editions.create` · `editions.edit` · `editions.delete` | ✅ |
| Registrations | `registrations.view` · `registrations.create` · `registrations.edit` · `registrations.submit` | ✅ |
| Athletes | `athletes.view` · `athletes.create` · `athletes.edit` · `athletes.delete` | ✅ |
| Officials | `officials.view` · `officials.create` · `officials.edit` · `officials.delete` | ✅ |
| Approvals | `approvals.view` · `approvals.approve` · `approvals.reject` | ✅ |
| Matches | `matches.view` · `matches.create` · `matches.edit` · `matches.manage-results` | ✅ |
| Medal Tallies | `medals.view` · `medals.manage` | ✅ |
| Standings | `standings.view` · `standings.manage` | 📋 |

---

## Peranan

| Peranan | Akses | Status |
|---------|-------|--------|
| **Admin** | Semua permissions — urus edisi, sahkan pendaftaran bagi pihak dekan, rekod keputusan | ✅ |
| **Faculty Manager** | Urus pendaftaran sukan fakulti sendiri — pilih sukan, daftar atlet & pegawai, submit | ✅ |
| **Faculty Dean** | Lihat & luluskan/tolak penyertaan sukan fakulti sendiri | ✅ |
| **User** | Lihat sahaja — fakulti, sukan, edisi | ✅ |

---

## Keutamaan Pelaksanaan

```
Fasa A  ████████████████████  v1.8.0  — Fakulti, Sukan & Edisi        ✅ SIAP
Fasa B  ████████████████████  v1.9.0  — Pendaftaran & Kelulusan       ✅ SIAP
Fasa C  ████████████████████  v1.10.1 — Jadual, Undian & Keputusan    ✅ SIAP
Fasa D  ████████████████████  v1.11.0 — Pungutan Pingat & Playoff    ✅ SIAP
Fasa E  ████████████████████  v1.12.1 — Dashboard, Portal & Keputusan  ✅ SIAP
```

---

## Nota

- **Fasa A & B digabungkan** dalam v1.8.0 kerana pendaftaran, atlet, pegawai dan kelulusan dibangunkan serentak.
- Konsep "Tournament" digantikan dengan **Edition** — lebih sesuai untuk konteks SAF (edisi tahunan).
- Konsep "Team Registration" digantikan dengan **Participation** — pemilihan sukan per fakulti per edisi.
- Admin boleh **approve/reject bagi pihak dekan** mana-mana fakulti untuk kemudahan operasi.
- **Fasa C** merangkumi undian liga (league draw), auto-generate round-robin berdasarkan susunan undian, rekod keputusan, dan pengiraan kedudukan liga secara automatik. Kedudukan kumpulan (standings) telah diintegrasikan dalam Fasa C kerana ia berkait rapat dengan keputusan perlawanan.
- **URL slug sukan** — URL kini guna slug mesra (`?sport=badminton-mixed`) dan bukannya ID numerik (`?sport=1`). Backward compatible.
- **Auto-generate disembunyikan** selepas schedule dijana. Reset schedule memerlukan confirmation modal dengan taip `RESET` untuk keselamatan.
- **Auto-generate format dua kumpulan** (≥6 pasukan) turut menjana placeholder perlawanan knockout (separuh akhir, tempat ketiga, akhir) dengan `faculty_*_id = null` — sedia untuk Fasa D auto-advance.
- **4 halaman awam** — Portal Utama (`/`), Papan Skor (`/scoreboard`), Keputusan (`/scoreboard/results`), Carian Jadual (`/lookup`). Semua tanpa auth, dalam bahasa Inggeris, dengan cross-linking penuh.
- **Portal utama menggantikan Laravel Welcome** — Route root `/` kini menghala ke `ScoreboardController@home` (bukan Inertia Welcome page).
- **Carian Jadual (My Schedule)** — Atlet dan pegawai boleh semak sukan, jadual dan keputusan mereka tanpa login. Carian melalui no. matrik atau no. IC.
- Model `Match` dinamakan **`GameMatch`** untuk mengelakkan konflik dengan kata kunci PHP `match`.
- Paparan perlawanan menggunakan gaya **fixture-list** (baris penuh) — diinspirasikan reka bentuk BBC Sport / Premier League.
- **Skor perlawanan** boleh direkodkan menerusi `ResultInputModal` termasuk senarai penjaring (scorers) dalam format JSON `extra_data`.
- Setiap fasa adalah **stand-alone** — boleh diuji secara berasingan selepas siap.
- Fasa C bergantung kepada A & B.
- Fasa D bergantung kepada C (placeholder knockout sudah wujud).
- Fasa E boleh dimulakan secara selari dengan D untuk bahagian dashboard.
- Setiap fasa disertai **version bump minor** dan kemaskini ROADMAP.md.
