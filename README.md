# KukerHub FE

Dashboard pelanggan KukerHub untuk memesan hosting, VPS NAT, dan VPS reguler, lalu memantau layanan, detail akses server, domain, kuota/pemakaian, tagihan QRIS, saldo, afiliasi, dan tiket support.

Fork dari dashboard pelanggan routerku-fe, disesuaikan branding dan menunya untuk KukerHub.

## Alur pesan layanan

1. Pilih jenis layanan: Hosting, VPS NAT, atau VPS Reguler.
2. Pilih paket.
3. Isi domain (wajib untuk hosting) dan durasi.
4. Pesanan dibuat, bayar lewat QRIS Sumopod.
5. Layanan aktif setelah pembayaran terkonfirmasi, lalu terpantau di Layanan Saya dan detail layanannya (IP, port NAT, username, OS, reboot, console, reinstall), Kuota & Pemakaian, Tagihan, dan Saldo.

## Menjalankan

```bash
npm ci
BACKEND_URL=http://localhost:3310 npm run dev
```

`BACKEND_URL` menunjuk ke API foundation yang menyediakan endpoint pelanggan KukerHub (`/api/kukerhub/*`: login, katalog, pesan layanan, layanan saya, domain, pemakaian, tagihan QRIS, tiket). Proxy `/api` di Vite meneruskannya ke sana.

Preview tanpa server: buka `http://localhost:5173/?demo=1` untuk contoh data.

Build:

```bash
npm run build
```
