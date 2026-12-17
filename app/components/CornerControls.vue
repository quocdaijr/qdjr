<template>
  <!-- Settings, not pages: the look, the vibe, light/dark and the language, each a labelled
       choice in one panel behind the corner toggle, so they cover no text until asked for. -->
  <div v-click-outside="close" class="corner-controls" :class="{'is-open': isOpen, 'is-hidden': isHidden && !isOpen}" @keydown.escape="closeToToggle">
    <button
      ref="toggle"
      type="button"
      class="corner-btn corner-toggle"
      :aria-expanded="isOpen"
      aria-controls="corner-panel"
      :aria-label="t('corner.toggle')"
      @click="isOpen = !isOpen"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
        <path v-if="isOpen" d="M6 6l12 12 M18 6L6 18"/>
        <path v-else d="M4 7h10 M18 7h2 M4 17h4 M12 17h8 M16 5v4 M10 15v4"/>
      </svg>
    </button>
    <div id="corner-panel" class="corner-panel">
      <!-- Visible group names; each control also names its group for assistive tech (legend / aria-label). -->
      <div class="corner-group">
        <span class="corner-group-label" aria-hidden="true">{{ t('mode.legend') }}</span>
        <ModeSwitch/>
      </div>
      <div v-if="store.isVibes" class="corner-group">
        <span class="corner-group-label" aria-hidden="true">{{ t('vibe.legend') }}</span>
        <VibeSwitch/>
      </div>
      <div class="corner-group corner-group-row">
        <div class="corner-group">
          <span class="corner-group-label" aria-hidden="true">{{ t('scheme.legend') }}</span>
          <SchemeSwitch/>
        </div>
        <div class="corner-group">
          <span class="corner-group-label" aria-hidden="true">{{ t('lang.legend') }}</span>
          <LangSwitch/>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const {t} = useI18n()
const store = useThemeStore()
const isOpen = ref(false)
const toggle = ref<HTMLButtonElement | null>(null)
// Out of the way while reading down the page (it would sit on the text), back on any scroll up.
const SHOW_NEAR_TOP_PX = 80
const isHidden = ref(false)
let lastY = 0
const onScroll = () => {
  const y = window.scrollY
  isHidden.value = y > lastY && y > SHOW_NEAR_TOP_PX
  lastY = y
}
onMounted(() => window.addEventListener('scroll', onScroll, {passive: true}))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
const close = () => {
  isOpen.value = false
}
// Escape folds the panel and hands focus back to the toggle that opened it.
const closeToToggle = () => {
  if (!isOpen.value) return
  close()
  toggle.value?.focus()
}
</script>
