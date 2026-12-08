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
    class="corner-btn mode-switch-icon"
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
