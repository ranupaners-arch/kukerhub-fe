# AGENTS.md — aturan untuk coding agent

Repo ini dashboard pelanggan **KukerHub**: pesan hosting / VPS NAT / VPS reguler, bayar QRIS, pantau layanan, detail akses server, domain, kuota, tagihan, saldo, afiliasi, dan tiket support. Fork dari routerku-fe. Repo ini **PUBLIC**.

## Peta repo

| Path | Isi |
| --- | --- |
| `src/pages/` | Halaman: Ringkasan, Pesan Layanan, Layanan Saya, Detail Layanan, Domain, Kuota & Pemakaian, Tagihan, Saldo, Afiliasi, Tiket Support, Pengaturan, Auth |
| `src/components/Layout.tsx` | Shell sidebar + header, menu KukerHub |
| `src/components/ui.tsx` | Logo, header halaman, panel, badge status, meter kuota, grafik pemakaian |
| `src/lib/api.ts` | Klien API `/api/kukerhub/*` + data contoh mode demo (`?demo=1`) |
| `src/lib/auth.tsx` | Sesi pelanggan (token di localStorage `kukerhub.token`) |
| `src/styles/kukerhub.css` | Token tema |
| `functions/api/` | Proxy `/api` untuk Cloudflare Pages |

Backend-nya ada di foundation (`apps/api/kukerhub.mjs`): login, katalog, `POST /api/kukerhub/orders`, layanan, domain, pemakaian, tagihan QRIS Sumopod, tiket. Bentuk respons di `src/lib/api.ts` harus tetap sama dengan backend.

## Aturan

- Label pendek, narasi bersih, bahasa Indonesia. Status layanan aktif ditandai titik hijau.
- Tabel harus terbaca di mobile (bungkus `overflow-x-auto`, jangan sampai terpotong).
- Jangan commit `.env`, key, token, atau data pelanggan. Repo public.
- Jangan tambah dependency tanpa tanya Ranupane.
- Sebelum bilang selesai: `npm run build` lolos, cek desktop dan mobile, tunjukkan screenshot.
- Commit: author Ranupane Rimba Argana <ranupaners@gmail.com>, Conventional Commits berbahasa Indonesia, tanpa Co-authored-by.
- Jangan deploy live tanpa perintah eksplisit Ranupane.
