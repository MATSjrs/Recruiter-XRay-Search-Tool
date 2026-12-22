# Flowly X-Ray Recruiter

Aplikasi web untuk membantu HR Recruiter mencari kandidat melalui **Google X-Ray Search** ke profil publik LinkedIn (`site:linkedin.com/in/`), tanpa login atau scraping akun LinkedIn. Filter pencarian disusun otomatis menjadi query Boolean, hasilnya tampil sebagai tabel kandidat yang rapi, dan dapat diekspor ke PDF dengan hyperlink aktif.

## Fitur

- **Search builder**: keyword posisi, skills, preferensi universitas (include), exclude universitas, exclude keyword/status, lokasi, dan jumlah hasil (10/15/20).
- **Live query preview**: query Boolean diperbarui langsung saat filter diubah, lengkap dengan tombol **Salin** untuk dipakai manual di Google.
- **Pencarian aman lewat server**: permintaan ke [Serper.dev](https://serper.dev) dilakukan di Route Handler `/api/search`; `SERPER_API_KEY` tidak pernah dikirim ke browser.
- **Tabel kandidat 1-20**: nomor, nama, posisi/headline, ringkasan snippet, link profil LinkedIn, pencarian instan di dalam tabel, pilih baris, dan hapus baris yang tidak cocok.
- **Export PDF**: A4 landscape berisi tanggal, ringkasan filter, tabel kandidat, dan link profil yang dapat diklik.
- **Preset filter lokal**: simpan dan pakai ulang kombinasi filter di `localStorage` browser.
- **Validasi & pembatasan**: input divalidasi dengan Zod, rate limit 15 pencarian/menit per IP, dan security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy).

## Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS
- Zod (validasi skema)
- jsPDF + jspdf-autotable (export PDF di sisi klien)
- lucide-react (ikon)
- Serper.dev (Google Search API)

## Menjalankan lokal

Prasyarat: Node.js 18.17+ (disarankan 20/22 LTS) dan API key Serper.dev (tersedia paket gratis untuk mencoba).

```bash
npm install
```

Salin `.env.example` menjadi `.env.local`, lalu isi API key:

```env
SERPER_API_KEY=your_serper_api_key_here
```

Jalankan server pengembangan:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Perintah lain:

```bash
npm run build      # build produksi
npm run start      # jalankan hasil build
npm run typecheck  # cek tipe TypeScript
```

## Environment variables

| Variabel | Wajib | Deskripsi |
| --- | --- | --- |
| `SERPER_API_KEY` | Ya | API key dari [serper.dev](https://serper.dev). Hanya dibaca di server (`/api/search`), jangan pernah memberi prefix `NEXT_PUBLIC_`. |

## Cara kerja

1. Filter dari form diubah menjadi query X-Ray oleh `src/lib/boolean-query.ts`, contoh:

   ```text
   site:linkedin.com/in/ ("HR Recruiter" OR "Talent Acquisition") ("Recruitment" OR "Employer Branding") ("UI" OR "ITB") "Indonesia" -"Universitas X" -"Intern"
   ```

2. Tombol **Cari Kandidat** mengirim `POST /api/search`. Route ini memvalidasi body dengan Zod, menerapkan rate limit per IP, lalu memanggil `https://google.serper.dev/search` memakai `SERPER_API_KEY`.
3. `src/lib/parser.ts` membersihkan hasil: hanya profil `https://*.linkedin.com/in/...` yang dipertahankan, URL duplikat dibuang, nama dan headline diekstrak dari judul hasil.
4. Tabel menampilkan hasil; baris yang dipilih (atau semua baris yang sedang tampil) dapat diekspor ke PDF.

## Struktur proyek

```text
.
├── .env.example
├── next.config.mjs                  # security headers
├── package.json
├── tailwind.config.ts
└── src/
    ├── app/
    │   ├── api/search/route.ts      # proxy aman ke Serper + rate limit
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx                 # halaman utama + preset lokal
    ├── components/
    │   ├── CandidateTable.tsx       # tabel, filter instan, seleksi baris
    │   ├── ExportPdfButton.tsx      # generator PDF
    │   ├── SearchBuilder.tsx        # form filter + preview query
    │   └── TagInput.tsx             # input chip/tag
    ├── lib/
    │   ├── boolean-query.ts         # pembentuk query X-Ray LinkedIn
    │   ├── parser.ts                # ekstraksi nama, headline, validasi URL
    │   ├── rate-limit.ts            # rate limit in-memory
    │   └── schemas.ts               # skema Zod
    └── types/
        └── candidate.ts             # tipe data kandidat & filter
```

## Deploy ke Vercel

1. Buka [vercel.com/new](https://vercel.com/new) lalu import repositori GitHub ini.
2. Di **Project Settings -> Environment Variables**, tambahkan `SERPER_API_KEY`.
3. Deploy. Tidak ada database atau layanan tambahan yang dibutuhkan.

## Catatan keamanan & batasan

- Aplikasi **tidak** melakukan scraping atau login ke LinkedIn; pencarian memakai hasil mesin pencari publik melalui Serper.dev.
- Hasil Google dapat berbeda antar waktu dan tidak menjamin kelengkapan profil; selalu verifikasi data sebelum menghubungi kandidat.
- Rate limit disimpan di memori proses. Pada deployment serverless, batas dihitung per instance function.
- Tidak ada data kandidat yang disimpan di server; preset filter hanya tersimpan di `localStorage` browser.
- Jangan commit `.env.local` atau API key. File tersebut sudah ada di `.gitignore`.
