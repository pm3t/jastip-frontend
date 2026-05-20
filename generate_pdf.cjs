const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, 'user_manual_images');

const htmlContent = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Panduan Pengguna JasTip</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');
    
    body {
      font-family: 'Outfit', sans-serif;
      color: #2D3748;
      line-height: 1.6;
      margin: 0;
      padding: 0;
      background-color: #ffffff;
    }
    
    /* Page Breaks and Layout */
    .page {
      page-break-after: always;
      padding: 20px 0;
    }
    .page:last-child {
      page-break-after: avoid;
    }
    
    /* Cover Page */
    .cover {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 900px;
      text-align: center;
      background: linear-gradient(135deg, #fbfaff 0%, #f3f0ff 100%);
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      margin: 20px;
      padding: 40px;
    }
    .cover h1 {
      font-size: 48px;
      color: #534AB7;
      margin-bottom: 10px;
      font-weight: 700;
      letter-spacing: -1px;
    }
    .cover h2 {
      font-size: 20px;
      color: #718096;
      font-weight: 400;
      margin-top: 0;
      margin-bottom: 100px;
    }
    .cover .meta {
      font-size: 14px;
      color: #a0aec0;
      margin-top: auto;
    }
    .cover .badge {
      background-color: #534AB7;
      color: white;
      padding: 6px 16px;
      border-radius: 30px;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 20px;
    }

    /* Content Styling */
    h2.section-title {
      font-size: 24px;
      color: #1a202c;
      border-bottom: 2px solid #534AB7;
      padding-pb: 8px;
      margin-top: 40px;
      margin-bottom: 20px;
      font-weight: 600;
    }
    h3.subsection-title {
      font-size: 18px;
      color: #2d3748;
      margin-top: 25px;
      margin-bottom: 10px;
      font-weight: 600;
    }
    p {
      font-size: 14px;
      margin-bottom: 15px;
      text-align: justify;
    }
    ul, ol {
      font-size: 14px;
      margin-bottom: 20px;
      padding-left: 20px;
    }
    li {
      margin-bottom: 6px;
    }
    
    /* Screenshots */
    .screenshot-container {
      margin: 25px 0;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      background-color: #f7fafc;
    }
    .screenshot {
      width: 100%;
      display: block;
      height: auto;
    }
    .screenshot-caption {
      text-align: center;
      font-size: 12px;
      color: #718096;
      padding: 10px;
      background-color: #edf2f7;
      border-top: 1px solid #e2e8f0;
      font-weight: 500;
    }

    /* Info Boxes */
    .info-box {
      background-color: #f4f3ff;
      border-left: 4px solid #534AB7;
      padding: 15px;
      border-radius: 0 8px 8px 0;
      margin: 20px 0;
      font-size: 13.5px;
    }
    .info-box strong {
      color: #534AB7;
    }

    /* Table of Contents */
    .toc {
      padding: 40px 0;
    }
    .toc-title {
      font-size: 28px;
      font-weight: 700;
      color: #1a202c;
      margin-bottom: 30px;
    }
    .toc-list {
      list-style: none;
      padding: 0;
    }
    .toc-item {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 12px;
      font-size: 16px;
    }
    .toc-name {
      font-weight: 600;
      color: #2d3748;
    }
    .toc-dots {
      flex-grow: 1;
      border-bottom: 1px dotted #cbd5e0;
      margin: 0 10px;
    }
    .toc-page {
      font-weight: 600;
      color: #718096;
    }
  </style>
</head>
<body>

  <!-- PAGE 1: COVER -->
  <div class="page">
    <div class="cover">
      <div class="badge">JASTIP PLATFORM v1.0</div>
      <h1>PANDUAN PENGGUNA</h1>
      <h2>Sistem Pengelolaan Jasa Titipan Belanja Premium</h2>
      
      <div style="margin-top: auto; font-weight: 600; font-size: 16px; color: #4a5568;">
        Tim Pengembang JasTip
      </div>
      <div class="meta">
        Dipublikasikan pada: Mei 2026<br>
        Dokumen Panduan Operasional Resmi
      </div>
    </div>
  </div>

  <!-- PAGE 2: DAFTAR ISI -->
  <div class="page" style="padding: 40px;">
    <div class="toc">
      <div class="toc-title">Daftar Isi</div>
      <ul class="toc-list">
        <li class="toc-item">
          <span class="toc-name">1. Pendahuluan & Autentikasi</span>
          <span class="toc-dots"></span>
          <span class="toc-page">3</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">2. Dashboard Utama & Kalkulator Kurs</span>
          <span class="toc-dots"></span>
          <span class="toc-page">4</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">3. Manajemen Pesanan (Orders)</span>
          <span class="toc-dots"></span>
          <span class="toc-page">5</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">4. Rincian Pesanan & Alur Status</span>
          <span class="toc-dots"></span>
          <span class="toc-page">6</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">5. Manajemen Invoice & Pembayaran</span>
          <span class="toc-dots"></span>
          <span class="toc-page">7</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">6. Tampilan Cetak Faktur (Invoice Print)</span>
          <span class="toc-dots"></span>
          <span class="toc-page">8</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">7. Manajemen Pelanggan (Customers)</span>
          <span class="toc-dots"></span>
          <span class="toc-page">9</span>
        </li>
        <li class="toc-item">
          <span class="toc-name">8. Profil Pelanggan & Riwayat Belanja</span>
          <span class="toc-dots"></span>
          <span class="toc-page">10</span>
        </li>
      </ul>
    </div>
  </div>

  <!-- PAGE 3: LOGIN -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">1. Pendahuluan & Autentikasi</h2>
    <p>
      Platform <strong>JasTip</strong> dirancang untuk menyederhanakan siklus bisnis jasa titipan (Jastip) belanja dari luar negeri maupun domestik. Aplikasi ini mempermudah pencatatan pesanan barang titipan, estimasi kurs mata uang asing, konversi tagihan otomatis, serta pencetakan invoice yang ramah cetak.
    </p>
    <p>
      Untuk menggunakan sistem, pengguna harus masuk menggunakan akun terdaftar melalui halaman autentikasi. Form login dilengkapi proteksi enkripsi kata sandi dan validasi data masukan secara real-time.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'login_page.png')}" alt="Halaman Login">
      <div class="screenshot-caption">Gambar 1.1: Antarmuka Form Login Autentikasi JasTip</div>
    </div>
    
    <div class="info-box">
      <strong>Keterangan Penggunaan:</strong> Masukkan alamat email terdaftar dan kata sandi Anda pada kolom yang disediakan, lalu klik tombol <strong>Masuk</strong> untuk diarahkan menuju Dashboard Utama.
    </div>
  </div>

  <!-- PAGE 4: DASHBOARD -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">2. Dashboard Utama & Kalkulator Kurs</h2>
    <p>
      Setelah berhasil login, Anda akan disambut oleh Dashboard Utama yang menyajikan ringkasan performa penjualan secara visual dan ringkas melalui empat panel statistik utama: Total Pesanan, Pesanan Aktif, Pendapatan Bulan Ini, dan Tagihan Belum Lunas.
    </p>
    <p>
      Di sisi kanan bawah, terdapat panel <strong>Kalkulator Estimasi Biaya</strong> yang memungkinkan agen menghitung total harga barang dalam Rupiah secara instan dengan memasukkan harga asli mata uang asing, kurs konversi saat ini, persentase fee jasa, dan biaya pengiriman.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'dashboard_page.png')}" alt="Dashboard Utama">
      <div class="screenshot-caption">Gambar 2.1: Panel Dashboard Utama dan Kalkulator Konversi Kurs</div>
    </div>
  </div>

  <!-- PAGE 5: ORDERS -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">3. Manajemen Pesanan (Orders)</h2>
    <p>
      Modul pesanan memuat daftar seluruh transaksi titipan yang dilakukan oleh pelanggan. Modul ini dilengkapi dengan bilah filter yang dinamis (berdasarkan Trip asal, Pelanggan, dan Status Pesanan) serta fitur pencarian nama pelanggan dengan sistem penomoran halaman (pagination) 10 data per halaman.
    </p>
    <p>
      Pengguna dapat membuat pesanan baru dengan menekan tombol <strong>+ Tambah Pesanan</strong>, yang akan memunculkan formulir pembuatan pesanan untuk mengasosiasikan transaksi dengan Trip perjalanan dan Customer tertentu.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'orders_page.png')}" alt="Daftar Orders">
      <div class="screenshot-caption">Gambar 3.1: Halaman Daftar Pesanan dengan Filter Pencarian</div>
    </div>
  </div>

  <!-- PAGE 6: ORDER DETAIL -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">4. Rincian Pesanan & Alur Status</h2>
    <p>
      Klik pada baris pesanan untuk membuka halaman <strong>Rincian Pesanan (Order Detail)</strong>. Halaman ini memuat informasi lengkap mengenai Trip perjalanan yang dituju, profil pembeli, ringkasan kalkulasi total harga, serta status pesanan.
    </p>
    <p>
      Pengguna dapat melakukan operasi CRUD untuk item barang titipan di dalam tabel item. Perubahan kuantitas, harga mata uang asing, dan fee jasa akan secara dinamis memperbarui <strong>Total Bayar (IDR)</strong> secara otomatis di backend. Halaman ini juga mendukung transisi status pesanan yang valid: <em>Pending &rarr; Processing &rarr; Arrived &rarr; Done</em>.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'order_detail_page.png')}" alt="Rincian Order">
      <div class="screenshot-caption">Gambar 4.1: Informasi Rincian Pesanan dan Kelola Item Belanjaan</div>
    </div>
  </div>

  <!-- PAGE 7: INVOICES -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">5. Manajemen Invoice & Pembayaran</h2>
    <p>
      Faktur tagihan (Invoice) dihasilan langsung dari detail pesanan yang sudah berstatus minimal *Processing*. Di modul <strong>Tagihan (Invoices)</strong>, seluruh faktur diurutkan berdasarkan tanggal terbaru. Terdapat tab status (*Semua, Belum Lunas, Lunas*) untuk memudahkan pelacakan arus kas.
    </p>
    <p>
      Untuk memproses pelunasan, pengguna dapat menekan tombol <strong>Tandai Lunas</strong>. Sistem akan menampilkan dialog konfirmasi pelunasan beserta pilihan metode pembayaran (Transfer Bank, Cash, E-Wallet, Kartu Kredit).
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'invoices_page.png')}" alt="Daftar Invoices">
      <div class="screenshot-caption">Gambar 5.1: Daftar Tagihan dan Filter Status Pelunasan</div>
    </div>
  </div>

  <!-- PAGE 8: INVOICE PRINT -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">6. Tampilan Cetak Faktur (Invoice Print)</h2>
    <p>
      Menekan tombol <strong>Lihat / Cetak</strong> pada baris tagihan akan mengalihkan pengguna ke halaman pratinjau faktur khusus. Halaman ini didesain steril dari menu sidebar dan topbar aplikasi agar siap dicetak.
    </p>
    <p>
      Tata letak faktur mengikuti standar profesional (memuat Logo JasTip, Detail Agen, Informasi Pelanggan, Rincian Tabel Barang, Persentase Jasa Titip, Keterangan Pembayaran, dan Kolom Tanda Tangan). Menekan tombol <strong>Cetak Invoice</strong> akan memicu dialog print bawaan sistem operasi.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'invoice_print_page.png')}" alt="Cetak Invoice">
      <div class="screenshot-caption">Gambar 6.1: Pratinjau Faktur Ramah Cetak (Print-friendly Invoice View)</div>
    </div>
  </div>

  <!-- PAGE 9: CUSTOMERS -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">7. Manajemen Pelanggan (Customers)</h2>
    <p>
      Modul <strong>Customer</strong> merupakan pusat data profil pembeli Jastip Anda. Tabel merangkum Nama Pelanggan, Email, Nomor Kontak (HP), Akun Instagram (opsional), serta kuantitas akumulasi pesanan yang pernah dibuat oleh pelanggan tersebut.
    </p>
    <p>
      Pengguna dapat mendaftarkan pelanggan baru menggunakan tombol <strong>+ Tambah Customer</strong> untuk membuka form pop-up pendaftaran.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'customers_page.png')}" alt="Daftar Customers">
      <div class="screenshot-caption">Gambar 7.1: Antarmuka Daftar Profil Pelanggan</div>
    </div>
  </div>

  <!-- PAGE 10: CUSTOMER DETAIL -->
  <div class="page" style="padding: 40px;">
    <h2 class="section-title">8. Profil Pelanggan & Riwayat Belanja</h2>
    <p>
      Mengklik opsi <strong>Detail</strong> pada baris pelanggan akan menampilkan profil terperinci pelanggan, termasuk catatan khusus belanja serta alamat pengiriman utama.
    </p>
    <p>
      Di halaman ini, pengguna dapat mengubah info profil dengan tombol <strong>Edit Profil</strong>. Halaman ini juga memuat tabel <strong>Riwayat Pesanan</strong> khusus pelanggan tersebut, yang mempermudah agen memonitor pesanan yang sedang berjalan maupun yang sudah selesai.
    </p>
    
    <div class="screenshot-container">
      <img class="screenshot" src="file://${path.join(imgDir, 'customer_detail_page.png')}" alt="Detail Customer">
      <div class="screenshot-caption">Gambar 8.1: Detail Profil Pelanggan dan Daftar Riwayat Belanja</div>
    </div>
  </div>

</body>
</html>
`;

(async () => {
  console.log('Generating PDF...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  
  const pdfPath = path.join('/home/bayu/Projects/JasTip', 'panduan_pengguna_jastip.pdf');
  
  await page.pdf({
    path: pdfPath,
    format: 'A4',
    margin: {
      top: '15mm',
      bottom: '15mm',
      left: '15mm',
      right: '15mm'
    },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size: 8px; width: 100%; text-align: right; padding-right: 20px; font-family: sans-serif; color: #a0aec0;">Panduan Pengguna JasTip</div>',
    footerTemplate: '<div style="font-size: 8px; width: 100%; text-align: center; font-family: sans-serif; color: #a0aec0;">Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span></div>'
  });
  
  console.log('PDF Generated successfully at:', pdfPath);
  await browser.close();
})();
