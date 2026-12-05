<div align="center">

# CCA — Craft & Code Agency

**Hybrid Agency & Bootcamp Platform untuk Data Science, Web Development, dan Multimedia**

[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-61DAFB?logo=react&logoColor=white)](./frondend)
[![Build](https://img.shields.io/badge/Build-Vite%206-646CFF?logo=vite&logoColor=white)](./frondend)
[![Backend](https://img.shields.io/badge/Backend-Laravel%2012-FF2D20?logo=laravel&logoColor=white)](./backend)
[![Auth](https://img.shields.io/badge/Auth-Laravel%20Sanctum-FF2D20)](./backend)
[![Database](https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql&logoColor=white)](./backend)
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-lightgrey)](#lisensi)

</div>

---

## Daftar Isi

1. [Tentang Proyek](#tentang-proyek)
2. [Fitur Utama](#fitur-utama)
3. [Arsitektur Sistem](#arsitektur-sistem)
4. [Tech Stack](#tech-stack)
5. [Struktur Repositori](#struktur-repositori)
6. [Alur Aplikasi](#alur-aplikasi)
7. [Model Data (ERD)](#model-data-erd)
8. [Referensi API](#referensi-api)
9. [Instalasi & Menjalankan](#instalasi--menjalankan)
10. [Konfigurasi Environment](#konfigurasi-environment)
11. [Deployment](#deployment)
12. [Keamanan](#keamanan)
13. [Testing](#testing)
14. [Known Limitations & Inkonsistensi](#known-limitations--inkonsistensi)
15. [Roadmap](#roadmap)
16. [Kontribusi & Konvensi](#kontribusi--konvensi)
17. [Tim](#tim)
18. [Kontak](#kontak)
19. [Lisensi](#lisensi)

---

## Tentang Proyek

**CCA (Craft & Code Agency)** adalah aplikasi web yang menggabungkan dua pilar bisnis dalam satu platform:

1. **Agency (Company Profile & Layanan)** — memperkenalkan studio digital hibrida yang menyatukan **logika (code & data)** dan **estetika (desain & multimedia)**. Pengunjung dapat melihat layanan, portofolio nilai, struktur tim, dan mengajukan konsultasi proyek.
2. **Academy (Bootcamp / Learning Management System)** — platform edukasi untuk mendaftar bootcamp, mengikuti kelas, membaca materi, mengerjakan kuis, dan memantau progres belajar secara mandiri.

Proyek ini lahir dari gagasan bahwa solusi digital terbaik tidak hanya berfungsi secara teknis, tetapi juga menyentuh pengguna melalui desain. Filosofi tersebut tercermin pada identitas visual (biru `#0ea5e9` dan oranye `#f97316`) serta tagline *"Menggabungkan Logika & Estetika"*.

Aplikasi terdiri dari dua bagian yang berjalan terpisah:

| Bagian | Peran | Direktori |
| --- | --- | --- |
| **Frontend** | Single Page Application (SPA) untuk pengunjung, member, dan admin | [`frondend/`](./frondend) |
| **Backend** | REST API, autentikasi, dan persistensi data | [`backend/`](./backend) |

> Catatan: nama folder `frondend` (bukan `frontend`) dipertahankan sesuai struktur repositori yang ada.

---

## Fitur Utama

### 🌐 Publik (tanpa login)

- **Home** — hero slider otomatis, ringkasan layanan, kelas bootcamp unggulan, testimoni berjalan, statistik animasi, dan CTA.
- **Layanan (Services)** — 6 layanan (Web Development, Data Science, UI/UX Design, Multimedia & Editing, Business Intelligence, Digital Branding) + alur kerja 4 tahap + modal konsultasi.
- **Bootcamp** — katalog kelas dengan filter informasi level, durasi, harga, dan benefit.
- **Tentang (About)** — visi, misi, nilai, dan struktur organisasi tim.
- **Navigasi & Footer** — tautan cepat, kontak, dan media sosial.

### 🔐 Autentikasi

- Registrasi akun baru (`member`), login, dan logout.
- Token akses **Bearer** berbasis Laravel Sanctum.
- Proteksi halaman dengan `ProtectedRoute` (redirect ke login bila belum terautentikasi).
- Manajemen sesi yang tahan refresh, sekaligus mencegah akses via tombol **back** / cache browser.

### 🎓 Member Area

- **Dashboard** — ringkasan kelas yang diikuti, total progres, dan jumlah sertifikat.
- **Kelas Saya** — daftar kelas dengan progress bar, tombol lanjut belajar, reset progres, dan hapus kelas.
- **Learning Room** — kurikulum modular, materi teks/HTML, kuis dengan skor kelulusan, navigasi antar-materi, dan perayaan penyelesaian.
- **Pengaturan** — edit profil (nama, email, foto) dan ganti password.

### 🛠️ Admin Area

- **Ringkasan** — total user, estimasi pendapatan bootcamp, dan jumlah siswa aktif.
- **Manajemen Pengguna** — daftar user, pencarian, tambah, edit, detail, dan hapus.
- **Monitoring Progres** — melihat progres belajar tiap user per kelas, serta reset/hapus kelas milik user.
- **Manajemen Kelas** — tampilan kelas yang dikelola admin.

### 🧩 Fitur Pendukung

- Desain responsif (mobile, tablet, desktop).
- Animasi *reveal on scroll* dan *stat counter*.
- Fallback data dummy ketika API tidak tersedia (agar UI tetap dapat didemokan).

---

## Arsitektur Sistem

```mermaid
flowchart LR
    U["Pengguna / Browser"] -->|HTTP(S)| SPA["Frontend SPA<br/>React 19 + TypeScript + Vite<br/>HashRouter + Tailwind (CDN)"]
    SPA -->|"REST JSON + Bearer Token"| API["Backend API<br/>Laravel 12 + Sanctum"]
    API -->|"Eloquent ORM"| DB[("MySQL<br/>database: cca")]
    API -->|"Upload avatar"| ST[("Storage publik<br/>storage/app/public")]
    SPA -.->|"Form konsultasi"| FS["FormSubmit.co<br/>(email)"]
    SPA -.->|"API tidak tersedia"| CONST["Fallback data dummy<br/>constants.ts"]

    classDef fe fill:#0ea5e9,color:#fff,stroke:#0369a1;
    classDef be fill:#f97316,color:#fff,stroke:#c2410c;
    classDef db fill:#0f172a,color:#fff,stroke:#334155;
    class SPA fe;
    class API be;
    class DB,ST db;
```

**Karakteristik arsitektur:**

- **Decoupled** — frontend dan backend berkomunikasi murni melalui JSON API; tidak ada server-side rendering.
- **Stateless API** — autentikasi memakai token Bearer, bukan cookie sesi.
- **HashRouter** — routing berbasis hash (`#/`) sehingga frontend dapat di-host sebagai file statis tanpa konfigurasi rewrite server.
- **Fallback-first UI** — `courseService.ts` mengembalikan data dummy dari `constants.ts` bila endpoint gagal, sehingga halaman tetap tampil.

---

## Tech Stack

### Frontend

| Kategori | Teknologi | Versi (dari `package.json`) |
| --- | --- | --- |
| UI Library | React | `^19.2.3` |
| Bahasa | TypeScript | `~5.8.2` |
| Build Tool | Vite | `^6.2.0` |
| Plugin React | `@vitejs/plugin-react` | `^5.0.0` |
| Routing | `react-router-dom` | `^7.11.0` |
| Ikon | `lucide-react` | `^0.562.0` |
| Styling | Tailwind CSS (via CDN `cdn.tailwindcss.com`) | — |
| Font | Plus Jakarta Sans (Google Fonts) | — |

### Backend

| Kategori | Teknologi | Versi (dari `composer.json`) |
| --- | --- | --- |
| Framework | Laravel | `^12.0` |
| Bahasa | PHP | `^8.2` |
| Autentikasi API | Laravel Sanctum | `^4.0` |
| Database | MySQL (produksi/dev) / SQLite (fallback) | — |
| ORM | Eloquent | bawaan Laravel |
| Shell interaktif | Laravel Tinker | `^2.10.1` |
| Testing | PHPUnit | `^11.5.3` |

---

## Struktur Repositori

```text
CCA FULL/
├── README.md                 # Dokumentasi ini
├── PERBAIKAN_AUTENTIKASI.md  # Catatan perbaikan alur autentikasi
│
├── frondend/                 # ── FRONTEND (React + Vite) ──
│   ├── App.tsx               # Definisi routing utama (HashRouter)
│   ├── index.tsx             # Entry point React
│   ├── index.html            # Shell HTML, Tailwind CDN, theme, import map
│   ├── constants.ts          # Data statis: hero slides, layanan, kursus, testimoni
│   ├── types.ts              # Tipe/interface TypeScript
│   ├── metadata.json         # Metadata aplikasi (AI Studio)
│   ├── vite.config.ts        # Konfigurasi Vite (port 3000, alias @)
│   ├── tsconfig.json         # Konfigurasi TypeScript
│   ├── package.json          # Dependensi & script frontend
│   ├── .env.local            # Variabel lingkungan frontend (legacy)
│   ├── components/
│   │   ├── Layout.tsx        # Wrapper Navbar + konten + Footer
│   │   ├── Navbar.tsx        # Navigasi responsif + status login
│   │   ├── Footer.tsx        # Footer & kontak
│   │   ├── HeroSlider.tsx    # Slider hero otomatis
│   │   ├── RevealOnScroll.tsx# Animasi saat elemen masuk viewport
│   │   └── ProtectedRoute.tsx# Guard halaman terautentikasi
│   ├── context/
│   │   └── AuthContext.tsx   # State autentikasi global (login/register/logout/profil)
│   ├── services/
│   │   └── courseService.ts  # Klien API kursus & progress
│   ├── pages/
│   │   ├── Home.tsx          # Beranda
│   │   ├── About.tsx         # Tentang & struktur organisasi
│   │   ├── Services.tsx      # Daftar layanan + konsultasi
│   │   ├── Bootcamp.tsx      # Katalog + alur pendaftaran
│   │   ├── Login.tsx         # Login / register / forgot (demo)
│   │   ├── Dashboard.tsx     # Member & Admin dashboard
│   │   └── LearningRoom.tsx  # Ruang belajar, materi, kuis
│   └── img/                  # Aset gambar tim & ikon
│
└── backend/                  # ── BACKEND (Laravel API) ──
    ├── artisan               # CLI Laravel
    ├── composer.json         # Dependensi PHP
    ├── .env / .env.example   # Konfigurasi lingkungan
    ├── routes/
    │   ├── api.php           # Seluruh endpoint REST
    │   ├── web.php           # Route web (welcome)
    │   └── console.php       # Perintah artisan kustom
    ├── app/
    │   ├── Http/Controllers/
    │   │   ├── Api/AuthController.php   # register, login, logout
    │   │   ├── UserController.php       # profil, CRUD user, reset/drop user-course
    │   │   ├── CourseController.php     # katalog, enroll, learn, progress
    │   │   └── LessonController.php     # penyelesaian lesson (belum dirutekan)
    │   └── Models/
    │       ├── User.php      # relasi courses & completedLessons
    │       ├── Course.php    # relasi lessons & users
    │       └── Lesson.php    # model materi
    ├── database/
    │   ├── migrations/       # Skema users, caches, jobs, tokens, courses, lessons, pivot
    │   ├── seeders/          # DatabaseSeeder, CourseSeeder
    │   └── factories/        # UserFactory
    ├── config/               # Konfigurasi Laravel (app, auth, database, sanctum, dll.)
    ├── storage/app/public/   # Avatar & file publik (via storage:link)
    └── tests/                # Test bawaan Laravel
```

---

## Alur Aplikasi

### 1. Autentikasi & Sesi

```mermaid
sequenceDiagram
    autonumber
    participant U as Pengguna
    participant SPA as Frontend (React)
    participant API as Laravel API
    participant DB as MySQL

    U->>SPA: Isi email & password
    SPA->>API: POST /api/login
    API->>DB: Auth::attempt() + createToken()
    DB-->>API: User + token
    API-->>SPA: access_token + user
    SPA->>SPA: Simpan token di localStorage<br/>set session_active di sessionStorage
    SPA-->>U: Redirect ke /dashboard

    Note over SPA,API: Saat refresh, SPA memanggil GET /api/user<br/>dan memvalidasi token Bearer
    Note over SPA: ProtectedRoute mencegah akses<br/>via back-button / bfcache / cache browser
```

**Detail implementasi (`AuthContext.tsx`):**

- `login()` / `register()` menyimpan `auth_token` dan `current_user_id` di `localStorage`, serta menandai `session_active = true` di `sessionStorage`.
- `processUser()` menormalkan URL foto, menambahkan cache-buster `?t=timestamp`, dan menyediakan avatar default via `ui-avatars.com`.
- `logout()` memanggil endpoint server, membersihkan seluruh storage, dan menimpa history browser.
- `checkAuth()` memvalidasi token ke `GET /api/user` saat aplikasi dimuat.

### 2. Pendaftaran Bootcamp (simulasi pembayaran)

```mermaid
sequenceDiagram
    autonumber
    participant U as Pengguna
    participant SPA as Frontend
    participant API as Laravel API

    U->>SPA: Klik "Daftar Bootcamp"
    alt Belum login
        SPA-->>U: Redirect ke /login (state: from=/bootcamp)
    else Sudah login
        U->>SPA: Isi form pendaftaran
        U->>SPA: Pilih metode bayar (QRIS / Transfer / E-Wallet)
        SPA->>SPA: Simulasi proses 2 detik
        SPA->>API: POST /api/courses/{id}/enroll
        API-->>SPA: 200 Berhasil mendaftar
        SPA-->>U: Modal sukses → Buka Dashboard
    end
```

> Pembayaran pada versi ini bersifat **simulasi** (tidak terhubung ke payment gateway). Detailnya di [Known Limitations](#known-limitations--inkonsistensi).

### 3. Belajar & Progres

```mermaid
flowchart TD
    A["Buka Dashboard"] --> B["GET /api/my-courses"]
    B --> C["Pilih kelas → /learn/:courseId"]
    C --> D["GET /api/courses/:id/learn"]
    D --> E["Pilih materi"]
    E --> F{"Tipe materi?"}
    F -->|Teks/HTML| G["Baca materi"]
    F -->|Kuis| H["Jawab soal → hitung skor"]
    H --> I{"Skor ≥ passingScore?"}
    I -->|Tidak| H
    I -->|Ya| J["Tandai selesai"]
    G --> J
    J --> K["POST /api/lessons/:id/complete"]
    K --> L["Progress = lesson selesai ÷ total lesson"]
    L --> M["Dashboard & Learning Room diperbarui"]
```

**Rumus progres** (konsisten di backend):

```text
progress_percent = round((jumlah lesson selesai / total lesson) × 100)
```

Nilai dihitung ulang pada `CourseController@myCourses` dan `LessonController@complete`, sehingga tetap akurat meskipun status completion berubah.

---

## Model Data (ERD)

```mermaid
erDiagram
    USERS ||--o{ COURSE_USER : "enroll"
    COURSES ||--o{ COURSE_USER : "diikuti"
    COURSES ||--o{ LESSONS : "memiliki"
    USERS ||--o{ LESSON_USER : "menyelesaikan"
    LESSONS ||--o{ LESSON_USER : "diselesaikan"
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : "memiliki token"

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        enum role "admin | member"
        string foto "avatar pada migration"
        timestamp created_at
        timestamp updated_at
    }

    COURSES {
        bigint id PK
        string title
        string slug UK "nullable"
        string category
        string level
        string duration
        string price
        string image
        text description
        int lessons_count
        timestamp created_at
        timestamp updated_at
    }

    LESSONS {
        bigint id PK
        bigint course_id FK
        string title
        text content
        string duration
        timestamp created_at
        timestamp updated_at
    }

    COURSE_USER {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        int progress_percent
        timestamp created_at
        timestamp updated_at
    }

    LESSON_USER {
        bigint id PK
        bigint user_id FK
        bigint lesson_id FK
        timestamp created_at
        timestamp updated_at
    }

    PERSONAL_ACCESS_TOKENS {
        bigint id PK
        string tokenable_type
        bigint tokenable_id
        string name
        string token UK
        text abilities
        timestamp last_used_at
        timestamp expires_at
    }
```

**Penjelasan relasi:**

| Relasi | Tipe | Keterangan |
| --- | --- | --- |
| `users` ↔ `courses` | Many-to-Many (`course_user`) | Satu user dapat mengikuti banyak kelas; kolom pivot `progress_percent` menyimpan progres. |
| `courses` → `lessons` | One-to-Many | Satu kelas memiliki banyak materi. |
| `users` ↔ `lessons` | Many-to-Many (`lesson_user`) | Mencatat materi yang sudah diselesaikan user. |
| `users` → `personal_access_tokens` | One-to-Many | Token Sanctum per perangkat/sesi. |

> ⚠️ **Catatan skema:** migration `create_users_table` membuat kolom `avatar`, sedangkan model & seluruh kode memakai `foto`. Selain itu, `lessons` belum memiliki kolom `type` dan `order` yang dipakai model. Lihat [Known Limitations](#known-limitations--inkonsistensi).

---

## Referensi API

**Base URL (development):** `http://localhost:8000/api`

**Autentikasi:** endpoint terproteksi memerlukan header:

```http
Authorization: Bearer {access_token}
Accept: application/json
```

### Endpoint Publik

| Method | Endpoint | Deskripsi | Body |
| --- | --- | --- | --- |
| `POST` | `/register` | Registrasi akun baru (role `member`) | `name`, `email`, `password` |
| `POST` | `/login` | Login & dapatkan token | `email`, `password` |

<details>
<summary><strong>Contoh — Register</strong></summary>

**Request**

```http
POST /api/register
Content-Type: application/json

{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "rahasia123"
}
```

**Response `201 Created`**

```json
{
  "message": "Registration successful",
  "access_token": "1|abcdef...",
  "token_type": "Bearer",
  "user": {
    "id": 3,
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "role": "member",
    "foto": null
  }
}
```

</details>

<details>
<summary><strong>Contoh — Login</strong></summary>

**Request**

```http
POST /api/login
Content-Type: application/json

{ "email": "budi@example.com", "password": "rahasia123" }
```

**Response `200 OK`** — struktur sama dengan register, dengan `message: "Login successful"`.

**Response `401 Unauthorized`**

```json
{ "message": "Invalid login details" }
```

</details>

### Endpoint Terproteksi (Auth)

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `POST` | `/logout` | Hapus token aktif |
| `GET` | `/user` | Ambil profil user saat ini + relasi `courses` |
| `PUT` / `POST` | `/user/profile-information` | Update nama, email, dan foto |
| `PUT` | `/user/password` | Ganti password |

### Endpoint Kursus

| Method | Endpoint | Deskripsi | Akses |
| --- | --- | --- | --- |
| `GET` | `/my-courses` | Kelas yang diikuti + progres | Member/Admin |
| `POST` | `/courses/{id}/enroll` | Daftar ke kelas | Member/Admin |
| `GET` | `/courses/{id}/learn` | Ambil isi kelas & status materi | Terdaftar |
| `POST` | `/courses/{id}/reset` | Reset progres kelas | Terdaftar |
| `DELETE` | `/courses/{id}/drop` | Hapus kelas dari daftar user | Terdaftar |
| `POST` | `/lessons/{id}/complete` | Tandai materi selesai | Terdaftar |

<details>
<summary><strong>Contoh — GET /api/my-courses</strong></summary>

```json
{
  "data": [
    {
      "id": 1,
      "title": "Fullstack Web Mastery",
      "category": "Web Dev",
      "level": "Intermediate",
      "duration": "12 Minggu",
      "price": "Rp 4.500.000",
      "image": null,
      "description": "Kuasai MERN Stack dari nol.",
      "lessons_count": 2,
      "progress": 50,
      "pivot": {
        "progress_percent": 50,
        "completed_lessons": 1,
        "total_lessons": 2
      }
    }
  ]
}
```

</details>

<details>
<summary><strong>Contoh — GET /api/courses/:id/learn (ringkas)</strong></summary>

```json
{
  "id": 1,
  "title": "Fullstack Web Mastery",
  "modules": [
    {
      "id": "mod_default",
      "title": "Materi Pembelajaran",
      "lessons": [
        {
          "id": 1,
          "title": "Intro to HTML",
          "content": "<p>Materi 1...</p>",
          "duration": "10 min",
          "is_completed": true
        }
      ]
    }
  ],
  "lessons_count": 2,
  "completed_lessons_count": 1,
  "progress_percentage": 50
}
```

</details>

### Endpoint Admin

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/users` | Daftar seluruh user + progres per kelas |
| `POST` | `/users` | Tambah user (multipart/form-data untuk foto) |
| `GET` | `/users/{user}` | Detail user |
| `PUT` / `PATCH` | `/users/{user}` | Update user |
| `DELETE` | `/users/{user}` | Hapus user |
| `POST` | `/admin/users/{user}/courses/{course}/reset` | Reset progres kelas milik user |
| `DELETE` | `/admin/users/{user}/courses/{course}/drop` | Hapus kelas milik user |

> ⚠️ **Penting:** endpoint admin saat ini hanya dilindungi `auth:sanctum` **tanpa pemeriksaan role**. Artinya member yang terautentikasi secara teknis dapat memanggil endpoint admin. UI menyembunyikannya, tetapi API belum. Lihat [Known Limitations](#known-limitations--inkonsistensi).

### Endpoint yang Belum Diekspos

`CourseController@index` (`GET /api/courses`) **belum terdaftar** di `routes/api.php`. Frontend memanggil endpoint ini di `courseService.ts`, namun karena belum ada, request gagal dan UI memakai data dummy dari `constants.ts`. Untuk mengaktifkan katalog dari database, tambahkan:

```php
// backend/routes/api.php
Route::get('/courses', [CourseController::class, 'index']);
```

---

## Instalasi & Menjalankan

### Prasyarat

| Kebutuhan | Versi minimum |
| --- | --- |
| Node.js | 18+ (disarankan 20+) |
| npm | 9+ |
| PHP | 8.2+ |
| Composer | 2.x |
| MySQL | 5.7+ / 8.0+ |

### 1. Backend (Laravel API)

```bash
cd backend

# Instal dependensi PHP
composer install

# Salin konfigurasi environment
copy .env.example .env        # Windows
# cp .env.example .env        # macOS / Linux

# Generate application key
php artisan key:generate
```

Sunting `backend/.env` dan sesuaikan koneksi database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=cca
DB_USERNAME=root
DB_PASSWORD=
```

Buat database `cca`, lalu jalankan migrasi & seeding:

```bash
# Jalankan seluruh migration
php artisan migrate

# (Opsional) Buat akun uji: test@example.com / password
php artisan db:seed

# Isi katalog kursus contoh (seeder terpisah)
php artisan db:seed --class=CourseSeeder

# Aktifkan akses file publik (avatar)
php artisan storage:link

# Jalankan server di port 8000 (sesuai BASE_URL frontend)
php artisan serve --port=8000
```

API akan tersedia di `http://localhost:8000/api`.

> **Catatan skema:** jika muncul error kolom `foto` tidak ditemukan pada tabel `users`, atau kolom `type`/`order` pada `lessons`, lihat [Known Limitations](#known-limitations--inkonsistensi) untuk alter tabel yang diperlukan.

### 2. Frontend (React + Vite)

```bash
cd frondend

# Instal dependensi
npm install

# Jalankan development server (port 3000)
npm run dev
```

Buka `http://localhost:3000`.

> `BASE_URL` backend masih ditulis langsung (*hardcoded*) sebagai `http://localhost:8000` di `AuthContext.tsx`, `courseService.ts`, dan `Dashboard.tsx`. Jika backend berjalan di host/port lain, ubah nilai tersebut.

### 3. Akun Uji

| Peran | Email | Password |
| --- | --- | --- |
| Member | `test@example.com` | `password` *(dari `UserFactory`)* |

Untuk membuat admin, ubah kolom `role` menjadi `admin` melalui database atau melalui menu **Users** setelah login sebagai admin.

### Ringkasan Perintah

| Lokasi | Perintah | Fungsi |
| --- | --- | --- |
| `backend/` | `php artisan serve --port=8000` | Menjalankan API |
| `backend/` | `php artisan migrate` | Menjalankan migrasi |
| `backend/` | `php artisan db:seed --class=CourseSeeder` | Mengisi katalog kursus |
| `backend/` | `php artisan storage:link` | Menautkan storage publik |
| `frondend/` | `npm run dev` | Menjalankan dev server |
| `frondend/` | `npm run build` | Build produksi |
| `frondend/` | `npm run preview` | Pratinjau hasil build |

---

## Konfigurasi Environment

### Backend — `backend/.env`

| Variabel | Nilai contoh | Keterangan |
| --- | --- | --- |
| `APP_NAME` | `CCA` | Nama aplikasi |
| `APP_ENV` | `local` / `production` | Mode lingkungan |
| `APP_KEY` | `base64:...` | Kunci enkripsi (wajib, hasil `key:generate`) |
| `APP_DEBUG` | `true` (dev) / `false` (prod) | Tampilkan detail error |
| `APP_URL` | `http://localhost:8000` | URL dasar aplikasi |
| `DB_CONNECTION` | `mysql` | Driver database |
| `DB_HOST` | `127.0.0.1` | Host database |
| `DB_PORT` | `3306` | Port database |
| `DB_DATABASE` | `cca` | Nama database |
| `DB_USERNAME` / `DB_PASSWORD` | `root` / *(kosong)* | Kredensial database |
| `SESSION_DRIVER` | `database` | Driver sesi |
| `FILESYSTEM_DISK` | `local` | Disk default |
| `QUEUE_CONNECTION` | `database` | Driver antrian |
| `MAIL_MAILER` | `log` | Driver email |

> File `.env` saat ini **ikut tersimpan di repositori** (berisi `APP_KEY`). Untuk produksi, rotate key dan pastikan `.env` tidak di-commit. Lihat [Keamanan](#keamanan).

### Frontend — `frondend/.env.local`

| Variabel | Nilai contoh | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | `PLACEHOLDER_API_KEY` | Sisa template AI Studio; tidak dipakai fitur inti |

`vite.config.ts` mengekspos `process.env.GEMINI_API_KEY` ke bundle. Konfigurasi ini merupakan warisan template dan tidak diperlukan untuk fungsi CCA saat ini.

---

## Deployment

### 1. Build Frontend

```bash
cd frondend
npm install
npm run build
```

Hasil build berada di `frondend/dist/`. Karena aplikasi memakai **HashRouter**, routing berjalan di sisi klien (`#/dashboard`, dst.), sehingga tidak memerlukan aturan rewrite khusus.

### 2. Deploy Backend (Laravel)

```bash
cd backend
composer install --no-dev --optimize-autoloader

cp .env.example .env
php artisan key:generate

# Sesuaikan .env: APP_ENV=production, APP_DEBUG=false, kredensial DB
php artisan migrate --force
php artisan storage:link

php artisan config:cache
php artisan route:cache
php artisan view:cache
```

Pastikan document root web server mengarah ke `backend/public/`.

### 3. Contoh Konfigurasi Nginx

```nginx
server {
    listen 80;
    server_name api.example.com;
    root /var/www/cca/backend/public;

    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include fastcgi_params;
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### 4. Langkah Produksi Lainnya

- **HTTPS wajib** — gunakan sertifikat TLS (Let's Encrypt).
- **CORS** — daftarkan domain frontend. Laravel 12 menangani CORS lewat middleware bawaan; tambahkan `config/cors.php` bila butuh kustomisasi `allowed_origins`.
- **Storage** — pastikan `storage/` dan `bootstrap/cache/` writable oleh user web server.
- **Antrian & scheduler** — jika fitur email/notifikasi diaktifkan, jalankan worker queue dan cron scheduler.
- **Ganti `BASE_URL`** — sesuaikan domain API di tiga file frontend, lalu build ulang.
- **Rotate secrets** — `APP_KEY` dan kredensial database harus baru untuk produksi.

---

## Keamanan

### Praktik yang sudah diterapkan

- ✅ Password di-hash dengan `Hash::make` (bcrypt).
- ✅ Autentikasi token via **Laravel Sanctum**; token dapat dicabut saat logout.
- ✅ Validasi input menggunakan `Validator` / `$request->validate()`.
- ✅ Atribut sensitif (`password`, `remember_token`) disembunyikan melalui `$hidden`.
- ✅ Pencegahan akses halaman terproteksi via back-button, `bfcache`, dan cache browser.
- ✅ Query melalui Eloquent/Query Builder (parameter binding) sehingga relatif aman dari SQL injection.

### Rekomendasi

- Tambahkan **middleware role admin** pada endpoint `/users` dan `/admin/*`.
- Pindahkan **`BASE_URL`** ke variabel environment (`import.meta.env`).
- Jangan commit `.env`; gunakan secret manager untuk produksi.
- Batasi tipe & ukuran file upload foto (saat ini `image`, max ±1–2 MB).
- Tambahkan rate limiting pada `/login` dan `/register` untuk mencegah brute force.
- Sanitasi HTML materi (`dangerouslySetInnerHTML`) sebelum ditampilkan.

---

## Testing

**Backend**

```bash
cd backend
php artisan test
```

Saat ini hanya tersedia test bawaan Laravel (`tests/Feature/ExampleTest.php`, `tests/Unit/ExampleTest.php`). Disarankan menambahkan feature test untuk autentikasi, enrollment, dan perhitungan progres.

**Frontend**

Belum tersedia test otomatis. Rekomendasi: tambahkan **Vitest** untuk unit test dan **Playwright** untuk E2E (login, enroll, belajar).

---

## Known Limitations & Inkonsistensi

Bagian ini mendokumentasikan kondisi nyata kode saat ini beserta dampak dan rekomendasinya.

| # | Temuan | Lokasi | Dampak | Rekomendasi |
| --- | --- | --- | --- | --- |
| 1 | `GET /api/courses` tidak terdaftar, padahal `CourseController@index` ada | `backend/routes/api.php` | Katalog publik selalu memakai data dummy `constants.ts` | Daftarkan route `Route::get('/courses', ...)` |
| 2 | Migration `users` membuat kolom `avatar`, sedangkan kode memakai `foto` | `..._create_users_table.php`, `User.php`, `UserController.php` | Error "Unknown column `foto`" bila kolom belum ditambah manual | Samakan nama kolom (`foto`) di migration & model |
| 3 | Tabel `lessons` tidak memiliki kolom `type` & `order`, padahal dipakai model & frontend (kuis) | `..._create_lessons_table.php`, `Lesson.php` | Fitur kuis butuh alter tabel manual | Tambahkan kolom `type` & `order` di migration |
| 4 | `LessonController@complete` tidak dirutekan; route mengarah ke `CourseController@completeLesson` yang tidak memperbarui `course_user.progress_percent` | `routes/api.php`, `LessonController.php` | Progres pivot baru ter-update saat `my-courses` dihitung ulang | Arahkan route ke `LessonController@complete` |
| 5 | `CourseSeeder` tidak dipanggil oleh `DatabaseSeeder` | `DatabaseSeeder.php` | `php artisan db:seed` tidak membuat katalog kursus | Panggil `$this->call(CourseSeeder::class)` |
| 6 | Tidak ada middleware role admin | `routes/api.php` | Member dapat memanggil endpoint admin | Tambahkan middleware/`Gate` untuk role admin |
| 7 | `BASE_URL` hardcoded `http://localhost:8000` | `AuthContext.tsx`, `courseService.ts`, `Dashboard.tsx` | Tidak siap multi-environment | Gunakan `import.meta.env.VITE_API_URL` |
| 8 | `.env` ikut ter-commit berisi `APP_KEY` | `backend/.env` | Risiko kebocoran secret | Rotate key & pastikan di-ignore |
| 9 | Sisa template AI Studio: `GEMINI_API_KEY`, import map `esm.sh` React 18 di `index.html` | `vite.config.ts`, `index.html`, `.env.local` | Kebingungan versi React; konfigurasi tak terpakai | Bersihkan konfigurasi legacy |
| 10 | Pembayaran & konsultasi masih simulasi (`setTimeout`, FormSubmit) | `Bootcamp.tsx`, `Services.tsx` | Tidak ada transaksi/persetujuan nyata | Integrasikan payment gateway & endpoint kontak |
| 11 | Lupa password hanya `alert()` demo | `Login.tsx` | Tidak ada alur reset nyata | Implementasikan reset via email |
| 12 | Belum ada test untuk alur bisnis | `backend/tests`, `frondend/` | Regresi tidak terdeteksi | Tambahkan feature & E2E test |

---

## Roadmap

### Jangka Pendek (stabilisasi)

- [ ] Daftarkan `GET /api/courses` dan hubungkan katalog ke database.
- [ ] Samakan skema database (`foto`, `type`, `order`) dengan kode.
- [ ] Tambahkan middleware role **admin** pada endpoint admin.
- [ ] Pindahkan `BASE_URL` ke environment variable.
- [ ] Panggil `CourseSeeder` dari `DatabaseSeeder`.
- [ ] Hapus konfigurasi legacy AI Studio / Gemini.

### Jangka Menengah (fitur)

- [ ] Integrasi payment gateway (Midtrans/Xendit) untuk pendaftaran nyata.
- [ ] Reset password via email + verifikasi email.
- [ ] Upload & pengelolaan materi/thumbnail dari admin (CRUD kursus & lesson).
- [ ] Manajemen modul (bukan hanya satu modul default).
- [ ] Sertifikat PDF otomatis setelah 100% progres.

### Jangka Panjang (skala)

- [ ] Test otomatis menyeluruh (unit, feature, E2E).
- [ ] Observability (logging terstruktur, monitoring).
- [ ] Multi-bahasa (i18n) dan aksesibilitas (a11y).
- [ ] CI/CD otomatis untuk build & deploy.

---

## Kontribusi & Konvensi

1. Buat branch dari `main`: `feature/nama-fitur` atau `fix/nama-bug`.
2. Ikuti gaya kode yang ada:
   - **Frontend:** TypeScript + functional component + React Hooks; penamaan `PascalCase` untuk komponen, `camelCase` untuk fungsi/variabel.
   - **Backend:** PSR-12, controller tipis, logika data melalui Eloquent.
3. Tulis commit message deskriptif (`feat:`, `fix:`, `refactor:`, `docs:`).
4. Pastikan `npm run build` (frontend) dan `php artisan test` (backend) berjalan sebelum mengajukan perubahan.
5. Perbarui dokumentasi bila mengubah endpoint atau skema.

---

## Tim

| Nama | Peran |
| --- | --- |
| **Muhammad Pangeran Nabil** | Direktur Utama (CEO) — Data Science & AI Engineering |
| **Aldo Alrad** | Project & Operation Lead (COO) |
| **Muhammad Farrel Satrio A** | Direktur Teknologi & Data (CTO) — Fullstack & Arsitektur Sistem |
| **Fikki Rahmat Maulana** | Direktur Marketing & Creative (CMO) — Content & Digital Marketing |
| **Taqwa Abdilah** | Direktur Pelatihan & Pengembangan (CLO) — Bootcamp & Kurikulum |

---

## Kontak

| Kanal | Detail |
| --- | --- |
| 📍 Alamat | Jl. Parangtritis KM 20, Daerah Istimewa Yogyakarta, Indonesia |
| ✉️ Email | [craftcode50@gmail.com](mailto:craftcode50@gmail.com) |
| ☎️ Telepon | +62 123 456 789 |
| 🌐 Website | — |

Untuk konsultasi layanan, gunakan modal **Konsultasi Gratis** pada halaman Layanan, yang mengirim permintaan melalui FormSubmit ke email di atas.

---

## Lisensi

**© 2026 CCA (Craft & Code Agency). All rights reserved.**

Kode sumber ini merupakan properti CCA. Penggunaan, distribusi, atau modifikasi di luar izin tertulis tidak diperkenankan. Untuk pertanyaan lisensi atau kolaborasi, hubungi [craftcode50@gmail.com](mailto:craftcode50@gmail.com).

---

<div align="center">

Dibangun dengan ❤️ oleh **CCA — Craft & Code Agency**

*"Menggabungkan Logika & Estetika"*

</div>

Website Full CCA 
Hybrid Agency
