<script setup lang="ts">
import type { Order, OrderStatus } from '~/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const notificationFeedback = ref('')
const manualDraft = ref<Record<number, string>>({})
const sendingOrderId = ref<number | null>(null)

async function sendManual(order: Order) {
  const message = manualDraft.value[order.id]?.trim()
  if (!message) return
  if (!confirm(`Kirim pesan WhatsApp untuk pesanan #${order.id}?`)) return
  sendingOrderId.value = order.id
  try {
    const result = await $fetch<{ status: string }>(`/api/admin/orders/${order.id}/notify`, { method: 'POST', body: { message } })
    notificationFeedback.value = result.status === 'accepted'
      ? `Pesanan #${order.id}: Meta menerima permintaan pengiriman; belum berarti pesan sudah diterima pelanggan.`
      : 'Status pengiriman belum diketahui.'
  }
  catch (error: any) {
    notificationFeedback.value = error?.data?.statusMessage || 'Gagal mengirim pesan WhatsApp.'
  }
  finally {
    sendingOrderId.value = null
  }
}
const { data: orders, status, refresh } = useFetch<Order[]>('/api/admin/orders', { lazy: true })

async function updateStatus(order: Order, newStatus: OrderStatus, done: () => void) {
  try {
    const result = await $fetch<{ notification: string }>(`/api/admin/orders/${order.id}`, { method: 'PATCH', body: { status: newStatus } })
    if (newStatus === 'confirmed') {
      const descriptions: Record<string, string> = {
        accepted: 'Meta menerima permintaan notifikasi WhatsApp. Pengiriman ke ponsel belum tentu selesai.',
        outside_window: 'Notifikasi tidak dikirim: di luar jendela chat WhatsApp 24 jam. Diperlukan template yang disetujui Meta.',
        failed: 'Notifikasi WhatsApp gagal dikirim. Periksa konfigurasi dan log.',
        already_processed: 'Notifikasi untuk konfirmasi ini sudah diproses sebelumnya.',
        unchanged: 'Status sudah Confirmed. Notifikasi tidak dikirim ulang.',
      }
      notificationFeedback.value = descriptions[result.notification] || 'Status pesanan diperbarui.'
    }
    await refresh()
  }
  catch (error: any) {
    notificationFeedback.value = error?.data?.statusMessage || 'Gagal memperbarui status pesanan.'
  }
  finally {
    done()
  }
}
</script>

<template>
  <div>
    <h1 class="mb-6 text-2xl font-bold">
      Orders
    </h1>

    <p v-if="notificationFeedback" role="status" class="mb-4 rounded border border-default p-3 text-sm">{{ notificationFeedback }}</p>

    <div v-if="status === 'pending'" class="max-w-2xl space-y-4">
      <USkeleton v-for="i in 3" :key="i" class="h-40 rounded-lg" />
    </div>

    <p v-else-if="orders && orders.length === 0" class="text-muted">
      Belum ada pesanan. Pesanan pelanggan akan muncul setelah checkout.
    </p>

    <div v-else class="grid max-w-2xl gap-4">
      <div v-for="order in orders" :key="order.id" class="space-y-3 rounded-lg border border-default p-3">
        <AdminOrderCard :order="order" @update-status="(newStatus, done) => updateStatus(order, newStatus, done)" />
        <div class="space-y-2">
          <p class="text-sm font-medium">Notifikasi WhatsApp Manual — Pesanan #{{ order.id }}</p>
          <p class="text-xs text-muted">Pesan layanan: gratis dalam jendela chat 24 jam. Di luar itu perlu template Meta yang berpotensi berbayar; pengiriman pesan bebas akan ditolak otomatis.</p>
          <UTextarea v-model="manualDraft[order.id]" :rows="3" placeholder="Tulis pesan kepada pelanggan..." class="w-full" />
          <UButton icon="i-lucide-send" :loading="sendingOrderId === order.id" :disabled="!manualDraft[order.id]?.trim()" @click="sendManual(order)">Kirim WhatsApp</UButton>
        </div>
      </div>
    </div>
  </div>
</template>
