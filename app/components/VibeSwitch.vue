<template>
  <fieldset class="vibe-switch">
    <legend class="sr-only">{{ t('vibe.legend') }}</legend>
    <label v-for="vibe in VIBES" :key="vibe" class="vibe-switch-option">
      <input
        class="sr-only"
        type="radio"
        :name="name"
        :value="vibe"
        :checked="store.vibe === vibe"
        @change="store.setVibe(vibe)"
      >
      <span class="vibe-switch-label">{{ LABELS[vibe] }}</span>
    </label>
  </fieldset>
</template>

<script setup lang="ts">
import {VIBES, useThemeStore, type Vibe} from '~/stores/theme'

const LABELS: Record<Vibe, string> = {
  terminal: 'Terminal',
  cartoon: 'Cartoon',
  galaxy: 'Galaxy'
}

const store = useThemeStore()
const {t} = useI18n()
// One radio group per instance: the home picker and the corner panel can both be on the page.
const name = `vibe-${useId()}`
</script>

<style scoped>
/* States: default · hover · focus-visible · active (pressed) · checked.
   disabled / loading / error / success do not apply to a theme control. */
.vibe-switch {
  display: inline-flex;
  gap: var(--space-3xs);
  padding: var(--space-3xs);
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-pill);
  background: var(--color-paper);
}

.vibe-switch-option {
  display: inline-flex;
}

.vibe-switch-label {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 var(--space-sm);
  border-radius: var(--radius-pill);
  font-family: var(--vibe-font-mono);
  font-size: var(--text-sm);
  color: var(--color-muted);
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out);
}

.vibe-switch-label:hover {
  color: var(--color-ink);
}

input:checked + .vibe-switch-label {
  background: var(--color-ink);
  color: var(--color-paper);
}

input:focus-visible + .vibe-switch-label {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

.vibe-switch-option:active .vibe-switch-label {
  transform: translateY(1px);
}
</style>
