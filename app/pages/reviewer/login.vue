<script setup lang="ts">
const password = ref('')
const busy = ref(false)
const error = ref('')
async function login() {
  if (!password.value || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch('/api/reviewer/login', { method: 'POST', body: { password: password.value } })
    password.value = ''
    await navigateTo('/reviewer')
  } catch {
    error.value = 'Login gagal. Periksa kredensial reviewer.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="mx-auto max-w-md p-8">
    <h1 class="mb-2 text-2xl font-bold">E-Wabot — Meta Reviewer</h1>
    <p class="mb-6 text-sm">Akses demonstrasi terbatas, terpisah dari administrator.</p>
    <form class="space-y-4" @submit.prevent="login">
      <label class="block">Password reviewer
        <input v-model="password" type="password" autocomplete="current-password" class="mt-2 w-full rounded border p-3" required>
      </label>
      <p v-if="error" role="alert" class="text-red-600">{{ error }}</p>
      <button type="submit" :disabled="busy" class="rounded bg-green-700 px-4 py-2 text-white">Masuk</button>
    </form>
  </main>
</template>
