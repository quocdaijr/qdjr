<template>
  <!-- Settings, not pages: the look, light/dark and the language, together in the bottom-left corner.
       On a phone they fold behind one button so they cover no text; on a wider screen the row is always open. -->
  <div v-click-outside="close" class="corner-controls" :class="{'is-open': isOpen}">
    <button
      type="button"
      class="corner-btn corner-toggle"
      :aria-expanded="isOpen"
      aria-controls="corner-items"
      :aria-label="t('corner.toggle')"
      @click="isOpen = !isOpen"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
        <path v-if="isOpen" d="M6 6l12 12 M18 6L6 18"/>
        <path v-else d="M4 7h10 M18 7h2 M4 17h4 M12 17h8 M16 5v4 M10 15v4"/>
      </svg>
    </button>
    <div id="corner-items" class="corner-items">
      <ModeSwitch variant="icon"/>
      <SchemeSwitch/>
      <LangSwitch/>
    </div>
  </div>
</template>

<script setup lang="ts">
const {t} = useI18n()
const isOpen = ref(false)
const close = () => {
  isOpen.value = false
}
</script>
