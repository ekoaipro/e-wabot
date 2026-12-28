<script setup lang="ts">
const { data, error } = await useFetch('/api/reviewer/demo')
if (error.value || !data.value) {
  await navigateTo('/reviewer/login')
}
const currency = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount)
const busy = ref(false)
async function logout() {
  if (busy.value) return
  busy.value = true
  try {
    await $fetch('/api/reviewer/logout', { method: 'POST' })
    clearNuxtData()
    await navigateTo('/reviewer/login')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main v-if="data" class="mx-auto max-w-5xl space-y-6 p-5 md:p-8">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">E-Wabot — Meta App Review</h1>
        <p class="text-sm text-muted">PT. Citra Eka Media · Read-only review workspace</p>
      </div>
      <UButton color="neutral" variant="outline" :loading="busy" @click="logout">Sign out / Keluar</UButton>
    </header>
    <UAlert color="warning" variant="subtle" title="Demo data only — bukan data pelanggan asli" description="This isolated preview does not send messages, access customer records, or call Meta directly. Real API usage must be demonstrated in the actual test recording." />
    <div class="grid gap-4 sm:grid-cols-3">
      <UCard><p class="text-sm text-muted">Demo products</p><p class="text-3xl font-semibold">{{ data.products.length }}</p></UCard>
      <UCard><p class="text-sm text-muted">Demo orders</p><p class="text-3xl font-semibold">{{ data.orders.length }}</p></UCard>
      <UCard><p class="text-sm text-muted">Demo messages</p><p class="text-3xl font-semibold">{{ data.conversation.length }}</p></UCard>
    </div>
    <UCard>
      <template #header><h2 class="font-semibold">Product catalog / Katalog produk</h2></template>
      <div v-for="item in data.products" :key="item.name" class="flex justify-between gap-3 border-b border-default py-3 last:border-0">
        <div><p class="font-medium">{{ item.name }}</p><p class="text-sm text-muted">Stock: {{ item.stock }}</p></div>
        <p>{{ currency(item.price) }}</p>
      </div>
    </UCard>
    <UCard>
      <template #header><h2 class="font-semibold">Example conversation / Contoh percakapan</h2></template>
      <div v-for="message in data.conversation" :key="message.role" class="mb-3 max-w-xl rounded-lg bg-elevated p-3">
        <p class="text-xs font-semibold text-muted">{{ message.role }}</p><p>{{ message.text }}</p>
      </div>
    </UCard>
    <UCard>
      <template #header><h2 class="font-semibold">Example order / Contoh pesanan</h2></template>
      <div v-for="order in data.orders" :key="order.id" class="flex flex-wrap items-center justify-between gap-3">
        <div><p class="font-medium">{{ order.id }}</p><p>{{ order.product }}</p></div>
        <div>{{ currency(order.total) }} · {{ order.status }}</div>
      </div>
    </UCard>
    <UCard>
      <template #header><h2 class="font-semibold">WhatsApp integration scope</h2></template>
      <p>Messaging: receive inbound WhatsApp webhooks and respond via WhatsApp Cloud API. Management: inspect the authorized WhatsApp Business account and webhook subscription.</p>
      <p class="mt-3 text-sm text-muted">No live status is asserted here. Embedded Signup and Coexistence are still under development.</p>
    </UCard>
    <footer class="flex flex-wrap gap-4 text-sm underline"><NuxtLink to="/privacy">Privacy policy</NuxtLink><NuxtLink to="/terms">Terms of service</NuxtLink><NuxtLink to="/data-deletion">Data deletion</NuxtLink></footer>
  </main>
</template>
