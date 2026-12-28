<script setup lang="ts">
import { parseCoexistenceEvent, type SignupCandidate } from '~~/shared/utils/embedded-signup'
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { data, status, error, refresh } = await useFetch('/api/admin/coexistence')
type SDK = {
  init(options: { appId: string, version: string, xfbml: boolean, cookie: boolean }): void
  login(callback: (r: {authResponse?: {code?: string}}) => void, options: Record<string, unknown>): void
}
const sdkReady = ref(false)
const busy = ref(false)
const notice = ref('')
const failure = ref('')
const attempt = ref<{id:string,expiresAt:string}|null>(null)
let sdk: SDK | undefined
let code: string | undefined
let candidate: SignupCandidate | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let launched = false
let destroyed = false

function resetFlow() {
  if (timer) clearTimeout(timer)
  attempt.value = null
  code = undefined
  candidate = null
  launched = false
}

function loadSdk() {
  if (!data.value?.canLaunch || sdkReady.value || typeof window === 'undefined') return
  const w = window as Window & { FB?: SDK }
  const useSdk = () => {
    if (destroyed || !data.value?.canLaunch || !w.FB) return
    sdk = w.FB
    sdk.init({appId:data.value.appId,version:'v26.0',xfbml:false,cookie:true})
    sdkReady.value = true
  }
  if (w.FB) { useSdk(); return }
  const existing = document.getElementById('ewabot-facebook-sdk')
  if (existing) { existing.addEventListener('load',useSdk,{once:true}); return }
  const script = document.createElement('script')
  script.id = 'ewabot-facebook-sdk'
  script.src = 'https://connect.facebook.net/en_US/sdk.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.onload = useSdk
  script.onerror = () => { failure.value = 'SDK Meta tidak dapat dimuat.'; script.remove() }
  document.head.append(script)
}

async function prepare() {
  if (!data.value?.canLaunch || !sdkReady.value || busy.value) return
  resetFlow()
  notice.value = ''
  failure.value = ''
  busy.value = true
  try {
    attempt.value = await $fetch('/api/admin/coexistence/start',{method:'POST'})
    notice.value = 'Sesi siap. Klik Buka Meta sebelum sesi berakhir.'
  } catch { failure.value = 'Sesi tidak dapat dibuat. Periksa konfigurasi staging.' }
  finally { busy.value = false }
}

async function finishIfReady() {
  if (!launched || !attempt.value || !code || !candidate || busy.value) return
  const body = {id:attempt.value.id,code,candidate}
  resetFlow()
  busy.value = true
  try {
    const result = await $fetch('/api/admin/coexistence/finish',{method:'POST',body})
    notice.value = 'Kandidat WABA ' + result.wabaId + ' · nomor ' + result.phoneNumberId + ' terverifikasi dan tersimpan terpisah. Belum aktif.'
  } catch {
    notice.value = ''
    failure.value = 'Verifikasi atau penyimpanan gagal. Periksa status onboarding di Meta sebelum mencoba lagi; kode tidak dapat digunakan ulang.'
  } finally { busy.value = false }
}

function onMessage(event: MessageEvent) {
  if (!launched) return
  const parsed = parseCoexistenceEvent(event.origin,event.data)
  if (parsed) { candidate = parsed; void finishIfReady() }
  else if (event.origin === 'https://www.facebook.com' || event.origin === 'https://web.facebook.com') {
    try {
      const payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      if (payload?.type === 'WA_EMBEDDED_SIGNUP' && ['CANCEL','ERROR','FINISH'].includes(payload.event)) {
        resetFlow()
        notice.value = ''
        failure.value = 'Onboarding tidak selesai sebagai Coexistence. Periksa status Meta sebelum mengulang.'
      }
    } catch { /* Ignore unrelated messages. */ }
  }
}

function launch() {
  if (!sdk || !data.value?.canLaunch || !attempt.value || busy.value || launched) return
  if (Date.parse(attempt.value.expiresAt) <= Date.now()) { resetFlow(); failure.value = 'Sesi kedaluwarsa.'; return }
  if (!window.confirm('Buka onboarding Meta untuk nomor WhatsApp Business yang sudah ada? Ini dapat menghubungkan akun di Meta, tetapi tidak mengaktifkan nomor di E-Wabot.')) return
  launched = true
  notice.value = 'Menunggu hasil onboarding Meta…'
  timer = setTimeout(() => { resetFlow(); notice.value = ''; failure.value = 'Hasil Meta belum lengkap. Periksa status Meta sebelum mencoba ulang.' }, Math.max(1000,Date.parse(attempt.value.expiresAt)-Date.now()))
  try {
    sdk.login((response) => {
      if (!launched) return
      if (!response.authResponse?.code) { resetFlow(); notice.value = ''; failure.value = 'Kode otorisasi tidak tersedia. Periksa status Meta.'; return }
      code = response.authResponse.code
      void finishIfReady()
    },{config_id:data.value.configurationId,response_type:'code',override_default_response_type:true,extras:{version:'v4',featureType:'whatsapp_business_app_onboarding',setup:{}}})
  } catch { resetFlow(); notice.value = ''; failure.value = 'Popup Meta tidak dapat dibuka.' }
}
onMounted(()=>{window.addEventListener('message',onMessage);loadSdk()})
watch(()=>data.value?.canLaunch,loadSdk)
onBeforeUnmount(()=>{destroyed=true;window.removeEventListener('message',onMessage);resetFlow()})
</script>

<template>
  <main class="max-w-3xl space-y-5">
    <div class="flex items-start justify-between gap-3">
      <div><h1 class="text-2xl font-bold">WhatsApp Coexistence</h1><p class="mt-1 text-sm text-muted">Hubungkan nomor WhatsApp Business HP tanpa memindahkan nomor aktif secara otomatis.</p></div>
      <UButton variant="outline" icon="i-lucide-refresh-cw" :loading="status === 'pending'" @click="refresh()">Periksa</UButton>
    </div>
    <UAlert v-if="!data?.canLaunch" color="warning" title="Belum aktif" description="Onboarding hanya tersedia setelah staging terpisah disiapkan dan diaktifkan. Produksi tetap dinonaktifkan." />
    <UAlert v-if="notice" color="info" :title="notice" />
    <UAlert v-if="failure" color="error" :title="failure" />
    <UAlert v-if="error" color="error" title="Gagal memeriksa konfigurasi" />
    <UCard v-if="data">
      <dl class="space-y-4 text-sm">
        <div><dt class="text-muted">Meta App ID</dt><dd class="font-mono">{{ data.appId }}</dd></div>
        <div><dt class="text-muted">Embedded Signup Configuration ID</dt><dd class="font-mono">{{ data.configurationId }}</dd></div>
        <div><dt class="text-muted">Phone Number ID yang sedang aktif</dt><dd class="font-mono">{{ data.activePhoneNumberId || 'Belum dikonfigurasi' }}</dd></div>
      </dl>
      <div class="mt-5 border-t border-default pt-4">
        <div class="flex flex-wrap gap-2">
          <UButton icon="i-lucide-link" :disabled="!data.canLaunch || !sdkReady || busy || !!attempt" :loading="busy" @click="prepare">Siapkan sesi</UButton>
          <UButton icon="i-lucide-external-link" :disabled="!attempt || busy || !sdkReady || launched" @click="launch">Buka Meta</UButton>
        </div>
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
