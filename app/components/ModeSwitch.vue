<template>
  <!-- The three looks as labelled choices: what each one is is visible before picking it. -->
  <fieldset class="seg mode-switch">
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
</template>

<script setup lang="ts">
import {MODES, useThemeStore, type Mode} from '~/stores/theme'

const store = useThemeStore()
const {t} = useI18n()
const LABEL = computed<Record<Mode, string>>(() => ({classic: t('mode.classic'), cv: t('mode.cv'), vibes: t('mode.vibes')}))
</script>
