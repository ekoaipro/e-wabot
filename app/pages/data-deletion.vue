<script setup lang="ts">
definePageMeta({ layout: 'legal' })
useSeoMeta({
  title: 'Penghapusan Data Pengguna | E-Wabot',
  description: 'Cara meminta penghapusan data pribadi yang tersimpan dalam E-Wabot.',
})
</script>

<template>
  <article class="space-y-8 leading-relaxed">
    <div class="space-y-3">
      <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Penghapusan Data Pengguna</h1>
      <p class="text-sm text-muted">Diperbarui: 28 Desember 2026</p>
      <p>Anda dapat meminta penghapusan data pribadi yang diproses E-Wabot dengan menghubungi PT. Citra Eka Media. Permintaan ini tidak memerlukan akun dashboard.</p>
    </div>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">Cara mengajukan permintaan</h2>
      <ol class="list-decimal space-y-3 pl-5">
        <li>Kirim email ke <a class="text-primary underline" href="mailto:elamteh@gmail.com">elamteh@gmail.com</a> dengan subjek "Permintaan Penghapusan Data E-Wabot".</li>
        <li>Sertakan nomor WhatsApp yang digunakan dalam layanan, nama jika tersedia, dan data yang ingin dihapus. Jangan menyertakan OTP, kata sandi, atau dokumen identitas tanpa diminta melalui proses yang aman.</li>
        <li>Pengelola akan meninjau permintaan, memverifikasi kepemilikan data bila diperlukan, dan memberi informasi mengenai hasil atau tindakan lanjutan melalui email.</li>
      </ol>
      <a class="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white hover:bg-emerald-800" href="mailto:elamteh@gmail.com?subject=Permintaan%20Penghapusan%20Data%20E-Wabot">
        <UIcon name="i-lucide-mail" class="size-4" aria-hidden="true" />
        Ajukan penghapusan melalui email
      </a>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">Data yang dapat diminta untuk dihapus</h2>
      <p>Informasi pelanggan, riwayat percakapan, keranjang, catatan balasan dan status pengiriman yang tersimpan di E-Wabot. Catatan transaksi yang masih diperlukan untuk penyelesaian pesanan, sengketa, keamanan atau kewajiban hukum dapat dipertahankan selama diperlukan.</p>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-semibold">Proses dan cakupan</h2>
      <p>Penghapusan ditangani secara manual setelah verifikasi. Penghapusan dari E-Wabot tidak otomatis menghapus pesan pada perangkat Anda atau catatan yang dikelola WhatsApp dan penyedia lain. Cadangan dapat mengikuti jadwal kedaluwarsa penyedia.</p>
      <p>Apabila Anda mempunyai pertanyaan tentang penanganan permintaan, silakan hubungi alamat email di atas atau baca <NuxtLink to="/privacy" class="text-primary underline">Kebijakan Privasi</NuxtLink>.</p>
    </section>
  </article>
</template>
