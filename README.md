# KukerHub FE

Dashboard pelanggan KukerHub untuk memesan hosting, VPS NAT, dan VPS reguler, lalu memantau layanan, detail akses server, domain, kuota/pemakaian, tagihan QRIS, saldo, afiliasi, dan tiket support.

Fork dari dashboard pelanggan routerku-fe, disesuaikan branding dan menunya untuk KukerHub.

## Alur pesan layanan

1. Pilih jenis layanan: Hosting, VPS NAT, atau VPS Reguler.
2. Pilih paket.
3. Isi domain (wajib untuk hosting) dan durasi.
4. Pesanan dibuat, bayar lewat QRIS atau saldo KukerHub. Selama QRIS berlabel sandbox, pembayaran adalah uji coba, bukan uang asli.
5. Layanan aktif setelah pembayaran terkonfirmasi, lalu terpantau di Layanan Saya dan detail layanannya (IP node bersama/NAT, port SSH, username, OS, reboot, reset password, reinstall, upload file hosting), Kuota & Pemakaian, Tagihan, dan Saldo.

## Menjalankan

```bash
npm ci
BACKEND_URL=http://localhost:3310 npm run dev
```

`BACKEND_URL` menunjuk ke API foundation yang menyediakan endpoint pelanggan KukerHub (`/api/kukerhub/*`: login, katalog, pesan layanan, layanan saya, domain, pemakaian, tagihan QRIS, tiket). Proxy `/api` di Vite meneruskannya ke sana.

Tidak ada mode demo/contoh data: akun baru mulai kosong, layanan muncul setelah pesan dan tagihan lunas. Hosting/VPS berjalan sebagai container berlimit dengan port khusus di IP bersama, bukan IP publik sendiri atau VM.

Build:

```bash
npm run build
```
