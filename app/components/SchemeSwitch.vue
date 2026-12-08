<template>
  <button
    type="button"
    class="corner-btn scheme-switch"
    :aria-label="store.isDarkMode ? t('scheme.toLight') : t('scheme.toDark')"
    :title="store.isDarkMode ? t('scheme.toLight') : t('scheme.toDark')"
    @click="store.toggleScheme()"
  >
    <!-- The look it switches to: a sun from dark, a moon from light. -->
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path v-if="store.isDarkMode" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4"/>
      <path v-else d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>
    </svg>
  </button>
</template>

<script setup lang="ts">
const store = useThemeStore()
const {t} = useI18n()
</script>
