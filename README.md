# TokoBuku

Backend API untuk toko buku digital: katalog buku, penulis, kategori, wishlist, dan order dengan pembayaran lewat webhook.

> **Status: proyek portofolio / belajar, bukan aplikasi produksi.**
> Repo ini hanya berisi backend API. Frontend ada di repo https://github.com/badruti94/toko-buku-fe.
> Alur pembayaran ditulis sebagai integrasi webhook, tetapi penyedia pembayaran yang dipakai saat pengembangan sudah tidak aktif. Kode order, webhook, dan pengecekan pembelian tetap bisa dibaca dan diuji secara lokal dengan data dummy.
> Sampel data buku yang dipakai saat pengembangan berasal dari buku domain publik (misalnya dari Project Gutenberg), bukan katalog toko yang sebenarnya.

## Demo live

| Bagian | URL |
| --- | --- |
| Frontend (Vercel) | https://toko-buku-fe.vercel.app/ |
| Backend yang dipakai demo | https://toko-buku.sapaai.prod.page |
| Payment simulator | https://payment-simulator-toko-buku-2.vercel.app/ |
| Halaman portofolio | https://badruti94.github.io/ |

Catatan demo:

- Backend di-hosting di blitz.cloud dan ikut tidur kalau tidak ada trafik. Request pertama
  setelah idle bisa lambat atau membalas `503` sampai halamannya dibuka di browser.
- Pembayaran di demo memakai payment simulator sendiri (repo `payment-simulator-toko-buku-2`)
  lewat `PAYMENT_SIMULATOR_URL`; simulator itu meniru API QRIS + webhook penyedia asli yang
  sudah tidak aktif, jadi alur order -> QR -> webhook tetap bisa dijalankan utuh.


## Fitur utama

- **Auth:** register, verifikasi register, login, refresh token, lupa password, reset password, logout. Autentikasi JWT dengan Passport, password di-hash dengan bcrypt, dan guard berbasis role (`admin` / `user`).
- **Penulis (authors):** CRUD penulis.
- **Kategori (categories):** CRUD kategori.
- **Buku (books):** CRUD buku (judul, deskripsi, harga, halaman, tahun, cover, file, penulis, kategori), daftar dengan pagination, detail buku, dan pengecekan apakah buku sudah dibeli (`is-bought`).
- **Wishlist:** tambah wishlist, lihat wishlist, hapus wishlist, dan cek apakah sebuah buku ada di wishlist.
- **File:** upload file tunggal dan upload banyak file, dengan penyimpanan Supabase Storage.
- **Order:**
  - Buat order dan minta pembayaran ke wallet.
  - Lihat daftar order, detail order, dan status order.
  - Lihat buku yang sudah dibeli (`bought-book`).
  - Webhook pembayaran untuk memperbarui status order.
- **Keamanan dan kualitas API:** validasi input dengan Zod, filter exception terpusat, middleware request-id dan logging, rate limiting (Throttler), dan dokumentasi Swagger.

## Tech stack

- NestJS 11, TypeScript
- PostgreSQL dengan TypeORM
- JWT (`@nestjs/jwt`, Passport), bcrypt
- Zod untuk validasi
- Swagger / OpenAPI (`@nestjs/swagger`)
- Redis (`@nestjs/cache-manager`, Keyv Redis) untuk cache, dipakai antara lain di alur auth/OTP
- RabbitMQ (`@nestjs/microservices`, AMQP) untuk layanan OTP
- Socket.io (`@nestjs/websockets`) untuk gateway event
- Supabase Storage untuk upload file
- Winston (`nest-winston`) untuk logging
- Jest untuk testing

## Arsitektur

Kode disusun dengan pemisahan lapisan yang jelas (clean architecture):

```text
src/
├── Aplications/      # DTO, use case, service abstraction, gateway abstraction
├── Commons/          # Decorator, filter, helper, interface, hasil pagination
├── Domains/          # Entity dan repository abstraction
├── Infrastructures/  # Entity TypeORM, repository, module, service, security, middleware
└── Interfaces/       # Controller HTTP, guard, pipe validasi, validasi Zod
```

Catatan: penulisan folder `Aplications` mengikuti struktur yang sudah ada di repo ini.

Alur order secara singkat:

```text
POST /orders
  -> buat order, minta pembayaran ke wallet, order berstatus pending
  -> webhook payment -> update payment_status
  -> GET /orders/:id/status untuk cek manual
  -> GET /books/:id/is-bought untuk memastikan akses file buku
```

## Endpoint

Base URL lokal: `http://localhost:3000`
Dokumentasi Swagger: `http://localhost:3000/api-docs`

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/health` | Cek kesehatan service |
| POST | `/auth/register` | Registrasi |
| POST | `/auth/register/verify` | Verifikasi registrasi |
| POST | `/auth/login` | Login, mengembalikan JWT |
| POST | `/auth/refresh` | Refresh token |
| POST | `/auth/forget-password` | Minta reset password |
| POST | `/auth/reset-password` | Reset password |
| POST | `/auth/logout` | Logout |
| POST | `/authors` | Buat penulis (admin) |
| GET | `/authors` | Daftar penulis |
| GET | `/authors/get-all` | Daftar semua penulis |
| PUT | `/authors/:id` | Ubah penulis (admin) |
| DELETE | `/authors/:id` | Hapus penulis (admin) |
| POST | `/books` | Tambah buku (admin) |
| GET | `/books` | Daftar buku dengan pagination |
| GET | `/books/:id` | Detail buku |
| GET | `/books/:id/file-url` | URL file buku |
| GET | `/books/:id/is-bought` | Cek apakah buku sudah dibeli user |
| GET | `/books/:id/edit` | Data buku untuk edit |
| PUT | `/books/:id` | Ubah buku (admin) |
| DELETE | `/books/:id` | Hapus buku (admin) |
| POST | `/categories` | Buat kategori (admin) |
| GET | `/categories` | Daftar kategori |
| PUT | `/categories/:id` | Ubah kategori (admin) |
| DELETE | `/categories/:id` | Hapus kategori (admin) |
| POST | `/wishlists` | Tambah wishlist |
| GET | `/wishlists` | Daftar wishlist |
| GET | `/wishlists/is-wishlist/:book_id` | Cek wishlist untuk sebuah buku |
| DELETE | `/wishlists/:book_id` | Hapus wishlist |
| POST | `/file/upload` | Upload satu file |
| POST | `/file/upload-multiple` | Upload banyak file |
| POST | `/orders` | Buat order dan minta pembayaran |
| GET | `/orders` | Daftar order milik user |
| GET | `/orders/bought-book` | Daftar buku yang sudah dibeli |
| GET | `/orders/:id` | Detail order |
| GET | `/orders/:id/status` | Cek status order |
| POST | `/orders/webhook/payment` | Webhook pembayaran |

Detail request/response lengkap ada di Swagger (`/api-docs`).

## Cara menjalankan

Prasyarat: Node.js, PostgreSQL, Redis, dan RabbitMQ. Untuk upload file, siapkan juga proyek Supabase Storage.

```bash
npm install
cp .env.example .env
# isi .env: PORT, JWT_SECRET, JWT_EXPIRES_IN, REFRESH_TOKEN_SECRET,
# REFRESH_TOKEN_EXPIRES_IN, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD,
# DB_NAME, DB_MAX_POOL, REDIS_HOST, REDIS_PORT, RABBITMQ_URL,
# CLOUDINARY_*, PROJECT_SLUG, API_KEY,
# SUPABASE_PROJECT_URL, SUPABASE_API_KEY, SUPABASE_SERVICE_ROLE_KEY,
# SUPABASE_BUCKET_NAME
npm run start:dev
```

Lalu buka:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api-docs`
- Health check: `http://localhost:3000/health`

Catatan: repo ini tidak menyertakan migration dan `synchronize` TypeORM tidak diaktifkan, jadi tabel harus disiapkan lebih dulu (lihat bagian Database dan tabel di bawah). Tanpa kredensial wallet yang aktif, pembuatan order bisa berjalan sampai tahap pembayaran pending, tetapi konfirmasi pembayaran live tidak bisa didemo.

## Database dan tabel (repo ini tidak menyertakan migration)

Repo ini **tidak menyertakan file migration**. `TypeOrmModule.forRootAsync` di `src/app.module.ts` juga tidak mengaktifkan `synchronize`, jadi TypeORM tidak akan membuat atau mengubah tabel sendiri saat aplikasi jalan.

Database dan tabelnya harus Anda siapkan dulu, disesuaikan dengan entity di `src/Infrastructures/entities`:

| Tabel | Entity |
| --- | --- |
| `users` | `user.entity.ts` |
| `refresh_token` | `refresh.entity.ts` |
| `categories` | `category.entity.ts` |
| `authors` | `author.entity.ts` |
| `books` | `book.entity.ts` |
| `wishlists` | `wishlist.entity.ts` |
| `orders` | `order.entity.ts` |

Sebagai titik awal ada `tables-ddl.sql` di root repo. Isinya DDL yang dipakai saat pengembangan (ditulis manual, bukan migration) dan sudah mencakup ketujuh tabel di atas beserta foreign key. Beberapa kolom di DDL itu (mis. `created_at`) tidak dideklarasikan di entity, jadi sesuaikan kalau perlu.

```bash
createdb toko_buku
psql -d toko_buku -f tables-ddl.sql
```

Catatan praktis setelah tabel siap:

- `POST /auth/register` selalu menyimpan user dengan role `user` (`user.role = 'user'` di `src/Aplications/use_case/auth.usecase.ts`) dan tidak ada endpoint untuk mengubah role, jadi akun admin dibuat dengan mengubah kolom `role` langsung di tabel `users` (nilai yang diizinkan: `user` atau `admin`).
- Alur register dan lupa password mengandalkan OTP yang dikirim lewat RabbitMQ (`queue: otp_queue`, event `otp.email`). Worker/consumer OTP-nya **tidak ada di repo ini**, jadi alur itu hanya berjalan sampai pengiriman OTP kalau worker-nya tidak dijalankan terpisah.

## Testing

```bash
npm test
```

