<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data, status, error, refresh } = await useFetch('/api/admin/coexistence')
</script>

<template>
  <main class="max-w-3xl space-y-5">
    <div class="flex items-start justify-between gap-3">
      <div><h1 class="text-2xl font-bold">WhatsApp Coexistence</h1><p class="mt-1 text-sm text-muted">Hubungkan nomor WhatsApp Business HP tanpa memindahkan nomor aktif secara otomatis.</p></div>
      <UButton variant="outline" icon="i-lucide-refresh-cw" :loading="status === 'pending'" @click="refresh()">Periksa</UButton>
    </div>
    <UAlert color="warning" title="Belum aktif" description="App Review sedang diproses. Onboarding belum dibuka hingga penyimpanan kredensial, validasi akun, dan pengujian aman selesai." />
    <UAlert v-if="error" color="error" title="Gagal memeriksa konfigurasi" />
    <UCard v-if="data">
      <dl class="space-y-4 text-sm">
        <div><dt class="text-muted">Meta App ID</dt><dd class="font-mono">{{ data.appId }}</dd></div>
        <div><dt class="text-muted">Embedded Signup Configuration ID</dt><dd class="font-mono">{{ data.configurationId }}</dd></div>
        <div><dt class="text-muted">Phone Number ID yang sedang aktif</dt><dd class="font-mono">{{ data.activePhoneNumberId || 'Belum dikonfigurasi' }}</dd></div>
      </dl>
      <div class="mt-5 border-t border-default pt-4">
        <UButton icon="i-lucide-link" disabled>Hubungkan WhatsApp Business</UButton>
        <p class="mt-2 text-xs text-muted">Tidak ada perubahan nomor, langganan webhook, atau token produksi dari halaman ini.</p>
      </div>
    </UCard>
    <UCard><template #header><h2 class="font-semibold">Tahapan aktivasi</h2></template>
      <ol class="list-decimal space-y-2 pl-5 text-sm">
        <li>Verifikasi izin dan kelayakan Coexistence pada Meta.</li>
        <li>Login melalui Embedded Signup untuk akun WhatsApp Business yang sudah ada.</li>
        <li>Validasi akses WABA dan nomor baru, lalu simpan sebagai kandidat terpisah.</li>
        <li>Uji webhook, routing nomor, dan pesan dari HP sebelum aktivasi.</li>
      </ol>
    </UCard>
  </main>
</template>
