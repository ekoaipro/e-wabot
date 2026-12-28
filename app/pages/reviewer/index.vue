<script setup lang="ts">
const { data, error } = await useFetch<{ authenticated: boolean }>('/api/reviewer/me')
if (error.value || !data.value?.authenticated) {
  await navigateTo('/reviewer/login')
}
async function logout() {
  await $fetch('/api/reviewer/logout', { method: 'POST' })
  await navigateTo('/reviewer/login')
}
</script>

<template>
  <main class="mx-auto max-w-3xl space-y-6 p-8">
    <h1 class="text-2xl font-bold">E-Wabot — Meta App Review</h1>
    <p>Area demonstrasi read-only. Tidak menampilkan token, nomor pelanggan, atau data produksi.</p>
    <section class="rounded border p-5">
      <h2 class="mb-2 text-xl font-semibold">WhatsApp Business Platform</h2>
      <p>E-Wabot mengintegrasikan WhatsApp Cloud API untuk menerima webhook pesan dan mengirim balasan pelanggan.</p>
      <p class="mt-2">Pengujian API dan rekaman alur pesan asli harus dilampirkan secara terpisah. Halaman ini bukan bukti koneksi API yang berhasil.</p>
    </section>
    <section class="rounded border p-5">
      <h2 class="mb-2 text-xl font-semibold">Fitur aplikasi</h2>
      <p>Dashboard administrator mengelola katalog, pesanan, percakapan, dan koneksi WhatsApp. Akses reviewer ini tidak memberikan izin mengubah data atau konfigurasi.</p>
      <p class="mt-2">Embedded Signup dan WhatsApp Coexistence masih dalam pengembangan.</p>
    </section>
    <button class="rounded border px-4 py-2" @click="logout">Keluar</button>
  </main>
</template>
