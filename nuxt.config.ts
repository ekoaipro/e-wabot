// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxt/ui'],

  vite: {
    server: {
      // Let webhook tunnels reach the dev server (dev only; unused in production)
      allowedHosts: ['.trycloudflare.com'],
    },
  },

  css: ['~/assets/css/main.css'],

  routeRules: {
    '/': { redirect: '/admin' },
    // The admin is a client-rendered app behind cookie auth — no SSR needed
    '/admin': { ssr: false },
    '/admin/**': { ssr: false },
    '/reviewer': { ssr: false, headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } },
    '/reviewer/**': { ssr: false, headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } },
  },

  runtimeConfig: {
    // Overridden by NUXT_WHATSAPP_* environment variables
    whatsappAccessToken: '',
    whatsappPhoneNumberId: '',
    // Account identifiers (not secrets); override for a different Meta account.
    whatsappBusinessAccountId: '1477051987869585',
    whatsappAppId: '1071610865964354',
    whatsappVerifyToken: '',
    whatsappAppSecret: '',
    whatsappEmbeddedSignupConfigId: '1493971008795609',
    coexistenceEnabled: false,
    coexistenceDatabaseUrl: '',
    coexistenceEncryptionKey: '',
    // Admin dashboard auth
    adminPassword: '',
    // Separate, optional reviewer-only password (NUXT_REVIEWER_PASSWORD).
    reviewerPassword: '',
    sessionPassword: '',
  },
})
