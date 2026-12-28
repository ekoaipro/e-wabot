<script setup lang="ts">
definePageMeta({ layout: 'legal' })
useSeoMeta({
  title: 'Kebijakan Privasi | E-Wabot',
  description: 'Informasi pemrosesan data pengguna layanan WhatsApp E-Wabot.',
})
</script>

<template>
  <article class="space-y-8 leading-relaxed">
    <div class="space-y-3">
      <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Kebijakan Privasi</h1>
      <p class="text-sm text-muted">Diperbarui: 28 Desember 2026</p>
      <p>E-Wabot adalah asisten belanja melalui WhatsApp yang dikelola oleh PT. Citra Eka Media, Banda Aceh, Indonesia. Kebijakan ini menjelaskan penggunaan data ketika Anda berinteraksi dengan layanan kami.</p>
    </div>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">1. Data yang kami proses</h2>
      <ul class="list-disc space-y-2 pl-5">
        <li>Nomor atau pengenal WhatsApp dan nama profil yang diteruskan oleh platform WhatsApp.</li>
        <li>Isi percakapan, pilihan menu, waktu pesan, pengenal pesan, serta informasi status dan percobaan pengiriman.</li>
        <li>Informasi keranjang, produk yang dipilih, jumlah, nilai dan status pesanan.</li>
        <li>Informasi teknis yang diperlukan untuk keamanan, pengoperasian dan pemecahan masalah layanan, termasuk catatan kesalahan.</li>
      </ul>
      <p>Jangan mengirim kata sandi, PIN, OTP, detail kartu pembayaran atau informasi sensitif lain melalui chatbot.</p>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">2. Tujuan pemrosesan</h2>
      <p>Data digunakan untuk menjawab pertanyaan produk, mengelola keranjang dan pesanan, menyediakan layanan pelanggan, mengirim balasan, mendeteksi pesan duplikat, mengatasi kegagalan pengiriman, menjaga keamanan dan memenuhi kewajiban yang berlaku.</p>
      <p>Chatbot menggunakan kecerdasan buatan. Isi percakapan yang relevan serta hasil pencarian produk atau pesanan dapat diproses oleh model AI untuk menghasilkan jawaban. Balasan otomatis dapat keliru; hubungi pengelola untuk memastikan informasi penting.</p>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">3. Penyedia layanan dan akses data</h2>
      <p>Untuk menyediakan layanan, data yang diperlukan diproses melalui WhatsApp Business Platform (Meta), Google Gemini untuk AI, Vercel untuk hosting dan fungsi server, serta Neon untuk database. Penyedia dapat memproses data di negara atau wilayah lain sesuai layanan dan ketentuan mereka.</p>
      <p>Admin yang berwenang dapat mengakses percakapan dan pesanan untuk pengelolaan layanan. Data juga dapat diungkapkan apabila diperlukan untuk memenuhi kewajiban hukum atau melindungi keamanan dan hak pihak terkait.</p>
      <p>Informasi tambahan tentang pemrosesan oleh penyedia dapat ditemukan pada kebijakan privasi masing-masing:</p>
      <ul class="list-disc space-y-1 pl-5">
        <li><a class="text-primary underline" href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp</a></li>
        <li><a class="text-primary underline" href="https://policies.google.com/privacy">Google</a></li>
        <li><a class="text-primary underline" href="https://vercel.com/legal/privacy-policy">Vercel</a></li>
        <li><a class="text-primary underline" href="https://neon.com/privacy-policy">Neon</a></li>
      </ul>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">4. Penyimpanan dan keamanan</h2>
      <p>Layanan menyimpan catatan percakapan dan transaksi agar admin dapat menindaklanjuti permintaan. Akses dashboard dibatasi melalui autentikasi dan komunikasi server menggunakan HTTPS. Tidak ada sistem yang sepenuhnya bebas dari risiko keamanan.</p>
      <p>Data disimpan selama diperlukan untuk operasional, penyelesaian pesanan, penanganan sengketa, keamanan dan kewajiban yang berlaku. Saat ini aplikasi tidak memiliki penghapusan otomatis berdasarkan umur data; permintaan ditangani secara manual. Salinan cadangan dan data pada penyedia lain mengikuti proses dan kebijakan penyedia tersebut.</p>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">5. Hak dan pilihan Anda</h2>
      <p>Anda dapat menghubungi kami untuk meminta akses, perbaikan, penghapusan atau pembatasan pemrosesan data pribadi sesuai ketentuan yang berlaku. Kami dapat memverifikasi bahwa Anda berhak mengajukan permintaan tersebut sebelum memprosesnya.</p>
      <p>Lihat <NuxtLink to="/data-deletion" class="text-primary underline">petunjuk penghapusan data</NuxtLink> untuk mengajukan permintaan. Anda juga dapat berhenti menggunakan layanan dengan tidak melanjutkan percakapan WhatsApp.</p>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">6. Kontak dan perubahan</h2>
      <p>Hubungi PT. Citra Eka Media di <a class="text-primary underline" href="mailto:elamteh@gmail.com">elamteh@gmail.com</a> untuk pertanyaan privasi atau permintaan data. Kami dapat memperbarui kebijakan ini seiring perubahan layanan; versi terbaru tersedia pada halaman ini.</p>
    </section>
  </article>
</template>
