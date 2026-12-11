<template>
  <!-- Inside the site's own layout, so the header, the language switch and
       the corner settings stay reachable from a dead link. -->
  <NuxtLayout>
    <section class="error-page">
      <h1 class="error-code font-display">{{ statusCode }}</h1>
      <p class="error-message">{{ message }}</p>
      <p class="error-links">
        <NuxtLinkLocale to="/" class="link error-link">{{ t('error.home') }} →</NuxtLinkLocale>
        <NuxtLinkLocale to="/about" class="link error-link">{{ t('home.cv') }}</NuxtLinkLocale>
        <NuxtLinkLocale to="/blog" class="link error-link">{{ t('home.blog') }}</NuxtLinkLocale>
      </p>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

// Nuxt looks for error.vue at the srcDir root (not layouts/). It renders
// outside app.vue, so it wraps itself in <NuxtLayout> and sets <html lang>.
// The router clears the error on the next navigation, so plain links work.
const props = defineProps<{ error: NuxtError }>()

const statusCode = computed(() => props.error?.statusCode ?? 500)

const {t, te} = useI18n()

const i18nHead = useLocaleHead()

const message = computed(() => {
  const key = `error.${statusCode.value}`
  return te(key) ? t(key) : t('error.default')
})
useHead(() => ({title: message.value.replace(/\.$/, ''), htmlAttrs: {lang: i18nHead.value.htmlAttrs?.lang}}))
</script>

<style scoped>
/* A quiet page in every look: the code, one line, two ways out. No motion. */
.error-page {
  display: grid;
  gap: var(--space-sm);
  justify-items: center;
  padding: var(--space-2xl) var(--space-sm);
  color: var(--color-ink);
  text-align: center;
}

.error-code {
  margin: 0;
  font-size: var(--step-2xl);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: 0.2em;
  font-variant-numeric: tabular-nums;
}

.error-message {
  max-width: 40ch;
  margin: 0;
  color: var(--color-muted);
}

.error-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-xs) var(--space-lg);
  margin: var(--space-xs) 0 0;
}

.error-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
}

.error-link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
</style>
