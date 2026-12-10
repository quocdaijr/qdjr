<template>
  <!-- Labelled choices, not a blind toggle: what is on shows, and Auto hands it back to the clock / OS. -->
  <fieldset class="seg scheme-switch">
    <legend class="seg-legend">{{ t('scheme.legend') }}</legend>
    <label v-for="choice in CHOICES" :key="choice" class="seg-option">
      <input
        class="seg-input"
        type="radio"
        :name="name"
        :value="choice"
        :checked="(store.scheme ?? 'auto') === choice"
        @change="pick(choice)"
      >
      {{ t(`scheme.${choice}`) }}
    </label>
  </fieldset>
</template>

<script setup lang="ts">
const CHOICES = ['auto', 'light', 'dark'] as const
type Choice = typeof CHOICES[number]

const store = useThemeStore()
const {t} = useI18n()
const name = `scheme-${useId()}`

function pick(choice: Choice) {
  if (choice === 'auto') store.clearScheme()
  else store.setScheme(choice)
}
</script>
