// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxthub/core', 'nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Task Manager',
      htmlAttrs: { lang: 'en' },
    },
  },
  // SQLite through Drizzle: a local file in `.data/` by default, Turso when
  // TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are set (production on Vercel).
  hub: {
    db: {
      dialect: 'sqlite',
      casing: 'snake_case',
    },
  },
})
