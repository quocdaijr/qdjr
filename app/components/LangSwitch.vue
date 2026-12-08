<template>
  <div class="corner-seg lang-switcher" role="group" :aria-label="t('lang.legend')">
    <NuxtLink
      v-for="l in all"
      :key="l.code"
      :to="switchLocalePath(l.code)"
      :class="l.code === locale ? 'is-current' : 'lang-switch'"
      :aria-current="l.code === locale ? 'true' : undefined"
      :hreflang="l.language"
      :lang="l.code"
      :aria-label="l.code === locale ? l.name : t('lang.switchTo', {language: l.name})"
    >{{ l.code.toUpperCase() }}</NuxtLink>
  </div>
</template>

<script setup lang="ts">
// Both languages side by side, the current one marked; the other one
// (.lang-switch) links to this page in that language.
const {locale, locales, t} = useI18n()
const switchLocalePath = useSwitchLocalePath()

const all = computed(() => locales.value as Array<{code: 'vi' | 'en'; language?: string; name?: string}>)
</script>
