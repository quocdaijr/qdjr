<template>
  <!-- No-Line: the hairline under the page head is the v3 look, kept in classic only. -->
  <header class="page-head flex-col px-6 py-12 lg:px-8 xl:pt-16 [[data-mode=classic]_&]:border-b [[data-mode=classic]_&]:border-gray-200 dark:[[data-mode=classic]_&]:border-gray-600">
    <div v-if="background" class="max-w-(--breakpoint-lg) mx-auto font-semibold text-center grow">
      <img :src="$urlResize ? $urlResize(background, '720p') : background || ''"
           :title="title"
           class="w-full max-h-48 object-cover shadow-md"
           :alt="title || 'Header background image'"
           @error="handleImageError">
    </div>
    <div class="page-head-text cv-column max-w-(--breakpoint-lg) mx-auto font-semibold text-center mt-4">
      <h1 v-if="title" :lang="lang || undefined" class="page-title font-display text-3xl font-bold text-gray-800 lg:text-5xl dark:text-gray-100">{{ title }}</h1>
      <p v-if="description" :lang="lang || undefined" class="page-desc mt-4 text-base text-gray-500 md:text-lg dark:text-gray-300">{{ description }}</p>
    </div>
  </header>
</template>

<script>
export default {
  name: "HeaderContent",
  props: {
    title: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      default: null
    },
    background: {
      type: String,
      default: null
    },
    // Language of the title/description when it differs from the page
    // (an untranslated original shown on an English page).
    lang: {
      type: String,
      default: null
    }
  },
  methods: {
    handleImageError(event) {
      console.warn('Header background image failed to load:', event.target.src)
      // Optionally hide the image container or show a fallback
      event.target.style.display = 'none'
    }
  }
}
</script>

<style scoped>
/* cv: the page head sits on the sheet's left edge and stays under the cv name in size (C4). */
[data-mode="cv"] .page-head {
  padding-inline: 0;
}

[data-mode="cv"] .page-head-text {
  text-align: left;
  font-weight: 400;
}

[data-mode="cv"] .page-title {
  font-size: var(--step-xl);
  line-height: 1.15;
}

[data-mode="cv"] .page-desc {
  margin-top: var(--space-2xs);
  font-size: var(--text-base);
  color: var(--color-muted);
}
</style>
