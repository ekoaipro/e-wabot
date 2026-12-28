<template>
  <div class="min-h-screen bg-default text-highlighted">
    <header class="border-b border-default">
      <div class="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div class="flex items-center gap-3">
          <span class="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white" aria-hidden="true">
            <UIcon name="i-lucide-shopping-bag" class="size-5" />
          </span>
          <div>
            <p class="font-bold">E-Wabot</p>
            <p class="text-xs text-muted">PT. Citra Eka Media</p>
          </div>
        </div>
        <nav aria-label="Dokumen layanan" class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <NuxtLink to="/privacy" active-class="font-semibold text-primary">Privasi</NuxtLink>
          <NuxtLink to="/terms" active-class="font-semibold text-primary">Ketentuan</NuxtLink>
          <NuxtLink to="/data-deletion" active-class="font-semibold text-primary">Penghapusan data</NuxtLink>
        </nav>
      </div>
    </header>
    <main class="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <slot />
    </main>
    <footer class="border-t border-default">
      <div class="mx-auto max-w-4xl px-5 py-6 text-sm text-muted">
        <p>PT. Citra Eka Media · Banda Aceh, Indonesia</p>
        <p class="mt-1">Kontak: <a class="text-primary underline" href="mailto:elamteh@gmail.com">elamteh@gmail.com</a></p>
      </div>
    </footer>
  </div>
</template>
