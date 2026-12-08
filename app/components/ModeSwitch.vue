<template>
  <fieldset v-if="variant === 'segmented'" class="seg mode-switch">
    <legend class="seg-legend">{{ t('mode.legend') }}</legend>
    <label v-for="mode in MODES" :key="mode" class="seg-option">
      <input
        class="seg-input"
        type="radio"
        name="mode"
        :value="mode"
        :checked="store.mode === mode"
        @change="store.setMode(mode)"
      >
      {{ LABEL[mode] }}
    </label>
  </fieldset>

  <button
    v-else
    type="button"
    class="mode-switch-icon"
    :aria-label="t('mode.current', {current: LABEL[store.mode], next: LABEL[next]})"
    :title="t('mode.title', {current: LABEL[store.mode]})"
    @click="store.toggleMode()"
  >
    <!-- One outline set: classic = a window, cv = a page of lines, vibes = a sparkle. -->
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path v-if="store.mode === 'classic'" d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M4 9h16"/>
      <path v-else-if="store.mode === 'cv'" d="M6 4h12v16H6z M9 9h6 M9 13h6 M9 17h3"/>
      <path v-else d="M12 4l1.8 4.6L18.5 10.5l-4.7 1.8L12 17l-1.8-4.7-4.7-1.8 4.7-1.9z M18 16v4 M16 18h4"/>
    </svg>
  </button>
</template>

<script setup lang="ts">
import {MODES, useThemeStore, type Mode} from '~/stores/theme'

withDefaults(defineProps<{variant?: 'segmented' | 'icon'}>(), {variant: 'icon'})

const store = useThemeStore()
const {t} = useI18n()
const LABEL = computed<Record<Mode, string>>(() => ({classic: t('mode.classic'), cv: t('mode.cv'), vibes: t('mode.vibes')}))
const next = computed<Mode>(() => MODES[(MODES.indexOf(store.mode) + 1) % MODES.length])
</script>

<style scoped>
/* States: default · hover · focus-visible · active (pressed). The segmented
   variant reuses main.css .seg. The icon variant floats in the bottom-left
   corner of every page (layouts/default.vue), across from scroll-to-top. */
.mode-switch-icon {
  position: fixed;
  bottom: var(--space-md);
  left: var(--space-md);
  z-index: 20;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-pill);
  color: var(--color-muted);
  background: color-mix(in oklch, var(--color-paper) 85%, transparent);
  backdrop-filter: blur(8px);
  transition: color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}

.mode-switch-icon:hover {
  color: var(--color-ink);
  border-color: var(--color-accent);
}

.mode-switch-icon:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.mode-switch-icon:active {
  transform: translateY(1px);
}

.mode-switch-icon svg {
  width: 1rem;
  height: 1rem;
}

@media print {
  .mode-switch-icon {
    display: none;
  }
}
</style>
