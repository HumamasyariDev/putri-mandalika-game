# SEGARA Game

Game petualangan 3D di browser tentang legenda Putri Mandalika dan tradisi Bau Nyale, Lombok.
Konsep dan naskah oleh tim mahasiswa Universitas 17 Agustus 1945 Surabaya, 2026.

Versi ceritanya ada di repo [putri-mandalika](https://github.com/HumamasyariDev/putri-mandalika).

## Babak

1. **Lentera desa** – bawa api dan nyalakan tujuh lentera
2. **Tiga pangeran** – taklukkan tantangan tiap pangeran
3. **Panggilan ke Seger** – pimpin warga melewati penjaga
4. **Bau Nyale** – tangkap nyale sebelum fajar
5. **Jelajahi pulau** – jalan bebas dan cari melati

Koin yang terkumpul bisa ditukar dengan kostum berkekuatan khusus.

## Kontrol

| Laptop | HP |
|---|---|
| WASD: bergerak | Sisi kiri layar: bergerak |
| Geser mouse: putar kamera | Sisi kanan layar: putar kamera |
| Spasi, dua kali: lompat ganda | Tombol panah atas |
| Shift: melesat | Tombol panah ganda |
| E: aksi dan bicara | Tombol kuning |

## Menjalankan di komputer sendiri

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`. Jangan membuka `index.html` langsung, karena rekaman suaranya tidak akan termuat.

## Mengubah kode

Ubah berkas di `src/` atau `templates/`, lalu jalankan `python3 tools/build.py` untuk membuat ulang `index.html`.

## Deploy ke Vercel

Import repo ini, pilih framework **Other**, dan kosongkan Build Command serta Output Directory.

## Kredit

- [three.js](https://threejs.org/) r128, lisensi MIT, dimuat dari CDN.
- Suara alam di `sound/` dari koleksi terbuka [Moodist](https://github.com/remvze/moodist), berlisensi CC0 dan Pixabay Content License.
- Model 3D, musik, dan efek lainnya dibuat lewat kode.
