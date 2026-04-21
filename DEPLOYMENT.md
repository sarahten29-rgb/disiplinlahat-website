# Cara Deploy Sistem E-Disiplin SMK LAHAT

Aplikasi ini menggunakan **React** dan **Vite**. Berikut adalah langkah-langkah untuk hos aplikasi ini secara luar:

## 1. Export Kod
Anda boleh memuat turun semua kod sumber sebagai ZIP melalui menu **Settings** di platform Google AI Studio (cari butang "Export to ZIP").

## 2. Pilihan Deploy (Percuma)

### A. Netlify (Paling Mudah)
1. Pergi ke [Netlify](https://www.netlify.com/).
2. Drag & Drop folder `dist` (dihasilkan selepas run `npm run build`) terus ke dashboard Netlify.
3. Aplikasi anda akan terus online!

### B. Vercel
1. Hubungkan akaun GitHub anda ke [Vercel](https://vercel.com/).
2. Import repository ini.
3. Vercel akan secara automatik mengesan aplikasi Vite dan melakukan deployment.

## 3. Deployment Manual pada Server
Jika anda mempunyai web hosting sendiri:
1. Pastikan anda menjalankan arahan: `npm run build`.
2. Muat naik isi kandungan folder `dist` (bukan folder `dist` itu sendiri) ke dalam direktori `public_html` atau `www` anda.

## Nota Penting
- Aplikasi ini menyimpan data menggunakan **LocalStorage**. Ini bermaksud data tersimpan dalam browser pengguna yang menggunakannya. Jika pengguna bertukar komputer, data mungkin tidak kelihatan.
- Untuk penyimpanan data berpusat (Cloud), langkah seterusnya adalah menghubungkannya dengan Google Sheets API atau Firebase yang anda minta sebelum ini.
