# Duit-1ne — Platform Permohonan Pinjaman, Pembayaran Balik & Security Vault

Platform web **Duit-1ne** yang menggabungkan pengalaman **Permohonan Pinjaman & Pembayaran Balik** bergaya *RayaWan* dengan tema **Hitam Putih Premium + Neon** (diinspirasikan oleh *Vercel*, *Neon DB*, dan *Supabase*) serta modul **Keeper / Bitwarden-style Security Vault** bersepadu.

## Ciri Utama yang Dibina

1. **Halaman Utama (Tanpa Borang Login/Register Terdedah)**
   - **Live Interactive Wallpaper** penuh skrin yang bertindak balas pada sentuhan/klik (*touch ripple & spotlight*).
   - **Navbar Panel** dengan pemilih bahasa (`BM` / `EN`), butang hamburger pembuka **Sidebar Drawer**, dan butang **Log Masuk**.
   - **Hero Section** lengkap dengan logo **Duit-1ne**, butang **Apply Now** pertama, dan butang **Ketahui lanjut** yang menatal secara automatik ke seksyen **Terma & Syarat**.
   - **Kalkulator Pinjaman Pintar** di bahagian atas dengan pelaras jumlah (`RM 500` – `RM 5,000`), pilihan tempoh (`91` – `180` hari), kiraan faedah harian `0.05%` (APR `18%`), input wajib **Nombor Telefon**, serta butang **Apply Now** khas pada kalkulator yang membuka halaman tersembunyi Log Masuk / Pendaftaran.
   - **3 Langkah Cara Berfungsi**, **Banner Bergambar + Teks**, **Promosi Ikon SVG Live**, **Testimoni Pelanggan**, **FAQ Accordion**, dan **Footer Korporat Beranimasi** (nama syarikat, lesen, alamat penuh, dan pautan aktif ke Terma & Syarat, Tentang Kami, Polisi Privasi, Blog & Notis Kod QR).

2. **Log Masuk Pelbagai Kaedah (`/login`)**
   - **Pengguna Sedia Ada (Lama)**: Masukkan **Nombor Telefon** & **PIN Keselamatan 6-Digit**, tandakan **Remember me**, dan wajib menandakan kotak persetujuan sebelum menekan **Continue**.
   - Turut menyokong **Email + Password**, **TOTP 6-Digit**, dan **Magic Link**.
   - **Akaun Demo Sedia Uji**: Telefon `0123456789` | PIN `123456` | E-mel `danial@duit-1ne.my` | Kata laluan `Duit1ne@2026`.

3. **Pendaftaran Pengguna Baharu (`/register`)**
   - Medan lengkap: `Fullname`, `Username`, `Email`, `Phone`, `Password`, `Re-enter Password`.
   - Wajib menetapkan **PIN Keselamatan 6-Digit** sebelum menekan **Continue** untuk menghantar **OTP Verification E-mel**.
   - Selepas OTP disahkan, sistem menghantar **Welcome Email** secara automatik dan mengaktifkan akaun.

4. **Duit-1ne Security Vault (`/vault`)**
   - Pengurus kata laluan ala Keeper Security / Bitwarden (Logins, Payment Cards, Secure Notes, Identities + Penjana Kata Laluan + Custom Fields).
   - Setiap bahagian **Note** dilengkapi butang **Edit field** yang membuka **Rich Text & Artist Canvas Editor** dengan alatan **Add Text**, **Add Sticker**, **Add Shape**, dan **Add Emoji** yang boleh diseret pada kanvas.

## Cara Menjalankan Projek (Cloud Environment / GitHub Codespaces / Tempatan)

```bash
npm install
npm test
npm run build
npm run server
```

Aplikasi akan berjalan di `http://localhost:3000`.
