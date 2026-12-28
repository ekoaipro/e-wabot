<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
type Account = { id: number, type: 'bank' | 'ewallet', provider: string, accountNumber: string, accountName: string, active: boolean }
const { data: accounts, refresh } = await useFetch<Account[]>('/api/admin/payment-accounts')
const editing = ref<number | null>(null)
const form = reactive({ type: 'bank' as 'bank' | 'ewallet', provider: '', accountNumber: '', accountName: '', active: false })
const error = ref('')
const saving = ref(false)
function edit(row?: Account) {
  editing.value = row?.id ?? null
  Object.assign(form, row ? { type: row.type, provider: row.provider, accountNumber: row.accountNumber, accountName: row.accountName, active: row.active } : { type: 'bank', provider: '', accountNumber: '', accountName: '', active: false })
  error.value = ''
}
async function save() {
  saving.value = true; error.value = ''
  try {
    if (editing.value) await $fetch('/api/admin/payment-accounts/' + editing.value, { method: 'PATCH', body: { ...form } })
    else await $fetch('/api/admin/payment-accounts', { method: 'POST', body: { ...form } })
    await refresh(); edit()
  } catch (e: any) { error.value = e?.data?.statusMessage || e?.message || 'Gagal menyimpan' }
  finally { saving.value = false }
}
</script>
<template>
  <div class="max-w-4xl space-y-6">
    <div><h1 class="text-2xl font-bold">Rekening & E-Wallet</h1><p class="text-sm text-muted">Kelola tujuan pembayaran manual untuk checkout WhatsApp. Rekening contoh wajib diganti sebelum diaktifkan.</p></div>
    <UCard><div class="space-y-3">
      <h2 class="font-semibold">{{ editing ? 'Edit metode pembayaran' : 'Tambah metode pembayaran' }}</h2>
      <div class="grid gap-3 md:grid-cols-2">
        <label class="space-y-1 text-sm">Jenis<select v-model="form.type" class="w-full rounded border border-default bg-default p-2"><option value="bank">Transfer Bank</option><option value="ewallet">E-Wallet</option></select></label>
        <label class="space-y-1 text-sm">Nama bank / e-wallet<input v-model="form.provider" class="w-full rounded border border-default bg-default p-2" placeholder="BSI, BCA, DANA, GoPay" /></label>
        <label class="space-y-1 text-sm">Nomor rekening / nomor e-wallet<input v-model="form.accountNumber" class="w-full rounded border border-default bg-default p-2" placeholder="Isi nomor asli" /></label>
        <label class="space-y-1 text-sm">Nama pemilik<input v-model="form.accountName" class="w-full rounded border border-default bg-default p-2" placeholder="Nama penerima" /></label>
      </div>
      <label class="flex items-center gap-2 text-sm"><input v-model="form.active" type="checkbox" /> Aktifkan untuk pelanggan WhatsApp</label>
      <p v-if="error" role="alert" class="text-sm text-red-600">{{ error }}</p>
      <div class="flex gap-2"><UButton :loading="saving" @click="save">Simpan</UButton><UButton color="neutral" variant="outline" @click="edit()">Batal / Baru</UButton></div>
    </div></UCard>
    <UCard><div class="space-y-3"><h2 class="font-semibold">Daftar tujuan pembayaran</h2>
      <div v-for="row in accounts" :key="row.id" class="flex flex-wrap items-center justify-between gap-3 border-b border-default py-3">
        <div><p class="font-medium">{{ row.provider }} <span class="text-xs text-muted">({{ row.type === 'bank' ? 'Bank' : 'E-Wallet' }})</span></p><p class="text-sm">{{ row.accountNumber }} · {{ row.accountName }}</p><p class="text-xs" :class="row.active ? 'text-green-600' : 'text-muted'">{{ row.active ? 'Aktif' : 'Nonaktif' }}</p></div>
        <UButton size="sm" variant="outline" color="neutral" @click="edit(row)">Edit</UButton>
      </div>
      <p v-if="!accounts?.length" class="text-sm text-muted">Belum ada metode pembayaran. Tambahkan metode baru atau jalankan migrasi 002 untuk contoh nonaktif.</p>
    </div></UCard>
  </div>
</template>
