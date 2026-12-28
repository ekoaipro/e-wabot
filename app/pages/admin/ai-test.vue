<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const prompt = ref('Halo, perkenalkan toko ini secara singkat.')
const reply = ref('')
const errorMessage = ref('')
const pending = ref(false)

async function testGemini() {
  pending.value = true
  reply.value = ''
  errorMessage.value = ''
  try {
    const result = await $fetch<{ ok: boolean, model: string, reply: string }>('/api/admin/ai-test', {
      method: 'POST',
      body: { prompt: prompt.value },
    })
    reply.value = result.reply
  }
  catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || 'Pengujian gagal. Periksa Vercel Runtime Logs.'
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl space-y-5">
    <h1 class="text-2xl font-bold">Uji Gemini AI</h1>
    <p class="text-sm text-muted">Pengujian ini hanya memanggil Gemini. Tidak mengirim WhatsApp, membuat pesanan, atau mengubah data pelanggan.</p>
    <UCard>
      <form class="space-y-4" @submit.prevent="testGemini">
        <label for="ai-test-prompt" class="block text-sm font-medium">Pesan pengujian</label>
        <textarea id="ai-test-prompt" v-model="prompt" maxlength="500" rows="3" required class="w-full rounded-lg border border-default bg-default p-3" />
        <UButton type="submit" :loading="pending" :disabled="!prompt.trim()">Uji Gemini</UButton>
      </form>
    </UCard>
    <UAlert v-if="errorMessage" color="error" title="Pengujian gagal" :description="errorMessage" />
    <UCard v-if="reply">
      <h2 class="mb-2 font-semibold">Balasan Gemini</h2>
      <p class="whitespace-pre-wrap text-sm">{{ reply }}</p>
    </UCard>
  </div>
</template>
