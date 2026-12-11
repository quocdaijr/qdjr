<template>
  <ol class="post-list cv-column">
    <li v-for="post in posts" :key="post.path" class="post-row">
      <span class="post-date">{{ formatPostDate(post.publishedAt, locale) }}</span>
      <div class="post-body">
        <NuxtLinkLocale :to="post.path" class="link post-title" :lang="post.originalOnly ? 'vi' : undefined">{{ post.title }}</NuxtLinkLocale>
        <PostTranslationBadge :post="post"/>
        <p v-if="post.description" class="post-desc" :lang="post.originalOnly ? 'vi' : undefined">{{ post.description }}</p>
      </div>
    </li>
  </ol>
</template>

<script setup lang="ts">
// The cv post list (date | title, two lines of description): the blog, search results and their fallback.
defineProps<{posts: BlogPost[]}>()
const {locale} = useI18n()
</script>

<style scoped>
/* cv list: the sheet's label | value rhythm, no stripe, pill or "Read more". */
.post-list {
  padding-block: var(--space-xl);
  list-style: none;
}

.post-row {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: var(--space-md);
  padding: var(--space-sm) 0;
}

.post-date {
  color: var(--color-muted);
  font-size: var(--text-sm);
  font-variant-numeric: tabular-nums;
  padding-top: 0.15em;
}

.post-title {
  white-space: normal;
  font-size: var(--step-md);
  font-weight: 600;
}

.post-desc {
  margin: var(--space-3xs) 0 0;
  display: -webkit-box;
  overflow: hidden;
  color: var(--color-muted);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

@media (width < 40rem) {
  .post-row {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3xs);
  }
}
</style>
