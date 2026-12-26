# Riset menu panel pelanggan hosting/VPS

Pola yang ditemukan di panel pelanggan hosting/VPS dan dipakai untuk KukerHub FE:

- WHMCS / client area hosting: ringkasan, layanan, domain, tagihan, saldo/add funds, tiket, afiliasi, detail akun, keamanan.
- Hostinger hPanel VPS: overview berisi status, IP, OS, lokasi, uptime, SSH username/port, perintah SSH, reboot, web console; pengaturan berisi reset password, SSH key, hostname, firewall; OS & panel untuk reinstall; backup & monitoring untuk snapshot, pemakaian, riwayat aksi; DNS manager.
- Sumopod: daftar VPS/VPS NAT -> Manage -> tab Access (IP publik/privat, hostname NAT, port, username, perintah SSH), Web Console, Reset Password, Configuration untuk reinstall/reset dan ganti OS, Renew untuk perpanjangan. Password tidak ditampilkan ulang oleh provider, jadi panel harus jelas soal simpan dan reset.
- Panel VPS NAT: IP bersama, host NAT, port SSH pribadi, daftar port forwarding, IPv6, console browser, reinstall, power control. Tanpa port NAT dan perintah SSH, pelanggan tidak bisa masuk.
- Niagahoster member area: layanan, domain, tagihan/history pembayaran, tiket bantuan, afiliasi, reset password, pengumuman.
- Proyek panel billing di GitHub (PNLCS, Nuvabill, GaiaCP, HostingOS): katalog/checkout, layanan, domain, invoice, saldo/wallet, tiket, afiliasi, knowledge base, sub-user, keamanan. Detail VPS berisi power, reinstall, snapshot/backup, console, firewall, SSH key, grafik pemakaian.

## Menu KukerHub FE

Layanan:
- Ringkasan: layanan aktif, tagihan belum bayar, jatuh tempo, saldo, tiket terbuka, grafik bandwidth, tagihan terbaru, layanan saya.
- Pesan Layanan: jenis hosting/VPS NAT/VPS reguler, paket, domain/hostname, durasi, bayar QRIS.
- Layanan Saya: daftar layanan dengan status, paket, IP/host NAT, OS, jatuh tempo, tombol Kelola.
- Detail Layanan: hostname, IP publik/IP node NAT, IPv6, host NAT, port NAT, port SSH, username, password awal, OS, lokasi, perintah SSH, panel hosting, nameserver, paket, masa aktif, kuota, reboot, console, reset password, reinstall OS, perpanjang/upgrade, tiket.
- Domain: domain, status, masa aktif, tautan ke layanan; nameserver/DNS di detail layanan.
- Kuota & Pemakaian: bandwidth, storage, CPU per layanan.

Keuangan:
- Tagihan: semua tagihan, status, jatuh tempo, bayar QRIS.
- Saldo: saldo tersedia, top up QRIS, riwayat saldo.
- Afiliasi: kode, link, klik, pendaftaran, komisi menunggu/dibayar, referral.

Akun:
- Tiket Support: buat tiket, daftar tiket, balasan.
- Pengaturan: profil, keamanan, notifikasi, keluar.

Belum tersambung backend: aksi reboot/console/reset password/reinstall, saldo, dan afiliasi masih menunggu endpoint foundation. UI memanggil endpoint pelanggan dan menampilkan hasil/error apa adanya, mode demo memakai contoh data.
