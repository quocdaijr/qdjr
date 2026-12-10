<template>
  <!-- footer -->
  <footer class="site-footer">
    <div class="flex flex-col justify-center items-center mt-16 text-sm text-gray-600 dark:text-gray-300">
      <SocialLinks size="sm" class="mb-3"/>
      <!-- A ticking clock is motion on the paper cv; classic (v3) and vibes keep it. -->
      <Clock v-if="!themeStore.isCv"/>
      <div class="flex mb-2 space-x-2">
        <div class="flex items-center">
          <span>{{ $t('footer.madeWith') }}&nbsp;</span>
          <span>
            &nbsp;
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-(--color-accent) [[data-mode=classic]_&]:text-red-500" viewBox="0 0 20 20"
              fill="currentColor">
              <path fill-rule="evenodd"
                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                clip-rule="evenodd" />
            </svg>
            &nbsp;
          </span>
          <span>&nbsp;{{ $t('footer.by') }}</span>
        </div>
      </div>
      <!--      <div class="mb-8 text-sm text-gray-500 dark:text-gray-300">-->
      <!--        Design inherited from-->
      <!--        <a class="text-blue-500 dark:text-blue-400" target="_blank" rel="noopener noreferrer"-->
      <!--           href="https://github.com/tailwindlabs/blog.tailwindcss.com">Tailwind Blog</a>-->
      <!--      </div>-->
    </div>
    <!-- Same small frosted control as the bottom-left row, mirrored on the right. -->
    <button v-show="isScrolled" type="button" :aria-label="$t('footer.scrollTop')"
            class="corner-btn back-to-top" @click="scrollTop">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 19V5 M6 11l6-6 6 6"/>
      </svg>
    </button>
  </footer>
  <!--/ footer -->
</template>

<script>
import Clock from "~/components/Clock"

const SHOW_AFTER_PX = 150

export default {
  name: "Footer",
  components: { Clock },
  data: () => ({isScrolled: false}),
  computed: {
    themeStore() {
      return useThemeStore()
    }
  },
  mounted() {
    window.addEventListener('scroll', this.onScroll, {passive: true})
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.onScroll)
  },
  methods: {
    onScroll() {
      this.isScrolled = window.scrollY > SHOW_AFTER_PX
    },
    scrollTop() {
      // Native smooth scroll; the old setInterval stepper never cleared itself
      // when the user scrolled during the animation.
      window.scrollTo({top: 0, behavior: 'smooth'})
    }
  }
}
</script>
