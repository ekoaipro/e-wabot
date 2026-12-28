<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

type DiagnosticError = { httpStatus: number | null, code: number | null }
type Connection = {
  wabaId: string, appId: string, phoneNumberId: string, configured: boolean,
  tokenValid: boolean | null, tokenAppMatches: boolean | null,
  managementPermission: boolean | null, messagingPermission: boolean | null,
  phoneLinked: boolean | null, phoneLinkedNormal: boolean | null, phoneLinkedSandbox: boolean | null,
  phoneAccessible: boolean | null, availablePhoneIds: string[], tokenWabaIds: string[], appSubscribed: boolean | null, canSubscribe: boolean,
  expiresAt: number | null, errors: Record<string, DiagnosticError | null>,
}
const data = ref<Connection | null>(null)
const pending = ref(false)
const notice = ref('')
const failure = ref('')
const checks = computed(() => data.value ? [
  { label: 'Konfigurasi server lengkap', value: data.value.configured },
  { label: 'Access token valid', value: data.value.tokenValid },
  { label: 'Token milik aplikasi ini', value: data.value.tokenAppMatches },
  { label: 'Izin whatsapp_business_management', value: data.value.managementPermission },
  { label: 'Izin whatsapp_business_messaging', value: data.value.messagingPermission },
  { label: 'Phone Number ID dapat diakses langsung', value: data.value.phoneAccessible },
  { label: 'Nomor di daftar WABA biasa', value: data.value.phoneLinkedNormal },
  { label: 'Nomor di daftar WABA sandbox', value: data.value.phoneLinkedSandbox },
  { label: 'Nomor terkait WABA (biasa atau sandbox)', value: data.value.phoneLinked },
  { label: 'Aplikasi berlangganan webhook WABA', value: data.value.appSubscribed },
] : [])
const diagnostics = computed(() => data.value ? Object.entries(data.value.errors).filter(([,error]) => error !== null) : [])
const expired = computed(() => data.value?.tokenValid === false || diagnostics.value.some(([,error]) => error?.code === 190))
const displayStatus = (value: boolean | null) => value === true ? 'Berhasil' : value === false ? 'Belum sesuai' : 'Belum terverifikasi'
async function check() {
  pending.value = true
  notice.value = ''
  failure.value = ''
  data.value = null
  try { data.value = await $fetch<Connection>('/api/admin/whatsapp-connection') }
  catch { failure.value = 'Pemeriksaan gagal. Pastikan Anda masih masuk dashboard, kemudian coba lagi.' }
  finally { pending.value = false }
}
async function subscribe() {
  if (!data.value?.canSubscribe || pending.value) return
  if (!window.confirm('Hubungkan aplikasi Ecommerce WA Bot ke WABA ' + data.value.wabaId + '? Meta akan mengirim event akun ini ke webhook yang sudah dikonfigurasi.')) return
  pending.value = true
  notice.value = ''
  failure.value = ''
  try {
    const result = await $fetch<{ changed: boolean, verified: boolean, status: Connection, error: DiagnosticError | null }>('/api/admin/whatsapp-connection', { method: 'POST', body: { confirm: true } })
    data.value = result.status
    if (result.verified) notice.value = 'Langganan WABA terverifikasi. Kirim pesan WhatsApp baru untuk uji webhook.'
    else if (result.error) failure.value = 'Meta menolak permintaan. Kode: ' + (result.error.code ?? 'tidak tersedia')
    else failure.value = 'Langganan belum terverifikasi. Periksa status dan konfigurasi sebelum mencoba kembali.'
  }
  catch { failure.value = 'Tidak dapat mengonfirmasi hasil. Klik Periksa koneksi sebelum mencoba ulang.' }
  finally { pending.value = false }
}

// Embedded Signup Coexistence: staging-only. No tokens are saved or production IDs replaced.
const signupConfig = useRuntimeConfig().public
const signupReady = ref(false)
const signupError = ref('')
const signupResult = ref('')

async function prepareEmbeddedSignup() {
  signupError.value = ''
  signupResult.value = ''
  if (!signupConfig.whatsappEmbeddedSignupConfigId || !signupConfig.whatsappEmbeddedSignupAppId) {
    signupError.value = 'App ID atau Configuration ID belum tersedia.'
    return
  }
  // Do not initiate Facebook Login until the secure code exchange and WABA
  // credential storage have been implemented. Starting here would authorize a
  // real number without safely completing onboarding.
  signupReady.value = true
}
</script>

<template>
  <div class="max-w-3xl space-y-5">\n    <UCard>\n      <template #header><h2 class="font-semibold">WhatsApp Business Coexistence — Embedded Signup</h2></template>\n      <div class="space-y-3 text-sm">\n        <p>Konfigurasi Meta sudah didaftarkan. Nomor WhatsApp Business di HP tidak akan diubah oleh pemeriksaan ini.</p>\n        <p><strong>Configuration ID:</strong> {{ signupConfig.whatsappEmbeddedSignupConfigId }}</p>\n        <p><strong>App ID:</strong> {{ signupConfig.whatsappEmbeddedSignupAppId }}</p>\n        <UButton icon="i-lucide-shield-check" @click="prepareEmbeddedSignup">Periksa kesiapan Embedded Signup</UButton>\n        <UAlert v-if="signupReady" color="warning" title="Onboarding belum diaktifkan" description="Konfigurasi ID tersedia. Langkah berikutnya adalah menambahkan Facebook Login SDK, penukaran authorization code di server, penyimpanan kredensial terenkripsi, serta validasi WABA dan nomor sebelum tombol Hubungkan diaktifkan." />\n        <UAlert v-if="signupError" color="error" :description="signupError" />\n        <p class="text-muted">Jangan melakukan migrasi nomor biasa atau memanggil /register untuk nomor Coexistence.</p>\n      </div>\n    </UCard>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Koneksi WhatsApp</h1>
        <p class="text-sm text-muted mt-1">Periksa token, akun bisnis, dan langganan webhook Meta.</p>
      </div>
      <UButton icon="i-lucide-refresh-cw" :loading="pending" @click="check">Periksa koneksi</UButton>
    </div>
    <UAlert v-if="notice" color="success" title="Koneksi" :description="notice" />
    <UAlert v-if="failure" color="error" title="Perlu perhatian" :description="failure" />
    <UCard v-if="!data && !pending && !failure">
      <p class="text-sm text-muted">Klik Periksa koneksi. Pemeriksaan tidak mengirim pesan WhatsApp atau mengubah data pelanggan.</p>
    </UCard>
    <UCard v-if="data">
      <dl class="grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm mb-5">
        <div><dt class="text-muted">WABA ID</dt><dd class="font-medium break-all">{{ data.wabaId }}</dd></div>
        <div><dt class="text-muted">App ID</dt><dd class="font-medium break-all">{{ data.appId }}</dd></div>
        <div><dt class="text-muted">Phone Number ID</dt><dd class="font-medium break-all">{{ data.phoneNumberId }}</dd></div>
      </dl>
      <div v-for="item in checks" :key="item.label" class="flex flex-wrap justify-between items-center gap-2 border-t border-default py-3">
        <span class="text-sm">{{ item.label }}</span>
        <UBadge :color="item.value === true ? 'success' : item.value === false ? 'error' : 'warning'" variant="subtle">{{ displayStatus(item.value) }}</UBadge>
      </div>
      <div class="mt-4 rounded-lg border border-default p-3 text-sm space-y-2">
        <p class="font-medium">Phone Number ID yang ditemukan di WABA</p>
        <p v-if="!data.availablePhoneIds.length" class="text-muted">Tidak ada ID nomor yang dikembalikan oleh pemeriksaan.</p>
        <p v-for="id in data.availablePhoneIds" :key="id" class="font-mono break-all">{{ id }}</p>
        <p class="font-medium mt-3">WABA target dari izin token (jika diberikan Meta)</p>
        <p v-if="!data.tokenWabaIds.length" class="text-muted">Meta tidak memberikan target WABA spesifik.</p>
        <p v-for="id in data.tokenWabaIds" :key="id" class="font-mono break-all">{{ id }}</p>
      </div>
      <p v-if="data.expiresAt" class="text-xs text-muted mt-2">Token berakhir: {{ new Date(data.expiresAt * 1000).toLocaleString('id-ID') }}</p>
      <UAlert v-if="expired" class="mt-4" color="warning" title="Token tidak valid atau kedaluwarsa" description="Perbarui token pada pengaturan Vercel, redeploy, lalu periksa kembali. Jangan bagikan token melalui chat." />
      <div v-if="diagnostics.length" class="text-sm mt-4 text-muted">
        <p v-for="[name,error] in diagnostics" :key="name">{{ name }}: HTTP {{ error?.httpStatus ?? 'tidak tersedia' }} · Kode Meta {{ error?.code ?? 'tidak tersedia' }}</p>
      </div>
      <div class="mt-5 flex flex-wrap items-center gap-3">
        <UButton v-if="data.canSubscribe" icon="i-lucide-link" :loading="pending" @click="subscribe">Hubungkan WABA</UButton>
        <span v-if="data.appSubscribed === false && !data.canSubscribe" class="text-sm text-muted">Cocokkan Phone Number ID dan WABA dengan daftar yang ditemukan. Langganan tidak dilakukan sebelum keterkaitan nomor terverifikasi.</span>
        <NuxtLink to="/admin/conversations" class="text-sm text-primary underline">Buka Conversations</NuxtLink>
      </div>
    </UCard>
  </div>
</template>
