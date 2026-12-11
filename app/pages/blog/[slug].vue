<template>
  <div class="h-full">
    <HeaderContent v-if="post" :title="post.title" :background="post.cover || ''" :lang="articleLang"/>

    <div v-if="post"
         class="cv-column flex pb-8 px-1 sm:px-2 my-12 border-b md:col-span-3 border-gray-200 dark:border-gray-600 w-full max-w-(--breakpoint-lg) mx-auto">
      <div class="w-full grow text-base">
        <div class="post-inset w-full sm:px-3 text-gray-800 dark:text-gray-200 leading-normal">
          <PostTranslationNotice :post="post"/>

          <!-- Meta reads as quiet text: muted, normal weight; the category is a text link. -->
          <p class="post-meta md:flex md:justify-between items-baseline mb-8 text-sm font-normal text-(--color-muted)">
            <NuxtLinkLocale v-if="post.category" :to="`/blog/category/${post.category}`" class="link">{{ post.category }}</NuxtLinkLocale>
            <span>{{ t('blog.published', {date: formatPostDate(post.publishedAt, locale, 'long')}) }}</span>
          </p>

          <div v-if="post.description" class="my-4" :lang="articleLang">
            <p class="post-lede pb-6 font-semibold break-normal text-gray-700 text-lg md:text-xl dark:text-gray-200">
              {{ post.description }}
            </p>
          </div>

          <article class="post-body prose md:prose-lg max-w-[68ch] dark:prose-invert text-gray-700 dark:text-gray-200 pb-8" :lang="articleLang">
            <div v-html="post.html"/>
          </article>

          <hr class="w-60 mx-auto text-gray-200 dark:text-gray-600">
        </div>

        <p v-if="post.tags && post.tags.length" class="post-tags post-inset mt-6 sm:px-3 text-sm text-(--color-muted)">
          <NuxtLinkLocale v-for="tag in post.tags" :key="tag" :to="`/blog/tag/${tag}`" class="link">#{{ tag }}</NuxtLinkLocale>
        </p>

        <!-- The way on: back to the list, and the neighbouring posts when the list is at hand. -->
        <!-- role, not <nav>: main.css bolds every router-link-active inside a nav, and "← Blog" is one here. -->
        <div class="post-nav post-inset mt-10 sm:px-3 text-sm" role="navigation" :aria-label="t('blog.title')">
          <NuxtLinkLocale to="/blog" class="link">{{ t('blog.backTo') }}</NuxtLinkLocale>
          <NuxtLinkLocale v-if="newer" :to="newer.path" class="link post-nav-newer" rel="prev">{{ t('blog.prev') }}</NuxtLinkLocale>
          <NuxtLinkLocale v-if="older" :to="older.path" class="link post-nav-older" rel="next">{{ t('blog.next') }}</NuxtLinkLocale>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const {t, locale} = useI18n()
const runtimeConfig = useRuntimeConfig()

const slug = String(route.params.slug || '')

const {data: post} = await useAsyncData(`blog-${locale.value}-${slug}`, () => fetchBlogPost(slug, locale.value))

if (!post.value) {
  throw createError({statusCode: 404, statusMessage: 'Page Not Found', fatal: true})
}

// Neighbours from the (cached) list, fetched lazily: the post renders even when the list fails.
const {data: list} = useAsyncData(`blog-neighbours-${locale.value}`, () => fetchBlogPosts(locale.value), {lazy: true, server: false})
const here = computed(() => (list.value ?? []).findIndex((p) => p.slug === slug))
const newer = computed(() => (here.value > 0 ? list.value![here.value - 1] : null))
const older = computed(() => (here.value >= 0 ? list.value![here.value + 1] ?? null : null))

// The language of the text actually shown, for screen readers and hyphenation.
const articleLang = computed(() => (post.value?.originalOnly || locale.value === 'vi' ? 'vi' : 'en'))

const tagsStr = computed(() => (post.value?.tags || []).join(', '))
const fullUrl = computed(() => `${runtimeConfig.public.baseUrl}${route.path}`)
const fullTitle = computed(() => (post.value?.title ? `${post.value.title} | ${t('blog.siteSuffix')}` : t('blog.siteSuffix')))

useHead(() => ({
  title: fullTitle.value,
  // `keywords` is not a useSeoMeta key in Unhead v3; it belongs in raw meta.
  meta: [{name: 'keywords', content: tagsStr.value}]
}))

useSeoMeta({
  title: () => post.value?.title || '',
  description: () => post.value?.description || '',
  ogType: 'article',
  ogUrl: () => fullUrl.value,
  ogTitle: () => fullTitle.value,
  ogDescription: () => post.value?.description || '',
  ogImage: () => post.value?.cover || post.value?.thumbnail || '',
  articlePublishedTime: () => toIso(post.value?.publishedAt),
  articleModifiedTime: () => toIso(post.value?.updatedAt || post.value?.publishedAt)
})

function toIso(value: unknown): string {
  if (!value) return ''
  const d = new Date(value as string | number | Date)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString()
}
</script>

<style scoped>
/* cv: the column's own padding is the gutter; the inner sm:px-3 insets would push the text off the head's edge. */
[data-mode="cv"] .post-inset {
  padding-inline: 0;
}

/* The date sits beside the category, not at the far end of the column. Classic keeps its v3 spread. */
html:not([data-mode="classic"]) .post-meta {
  display: flex;
  justify-content: flex-start;
}

/* cv and vibes: the lede is the article's first paragraph, a step up, not a second title.
   Classic keeps its v3 lede. */
html:not([data-mode="classic"]) .post-lede {
  max-width: 35em; /* the article's measure, so the lede doesn't run wider than the body under it */
  font-size: var(--step-md);
  font-weight: 400;
}

/* About 70 characters a line at prose-lg; classic keeps v3's 68ch. */
html:not([data-mode="classic"]) .post-body {
  max-width: 60ch;
}

/* Tailwind Typography wraps inline code in literal backticks; cv and vibes mark it with a tint instead. */
html:not([data-mode="classic"]) .prose :where(code):not(:where(pre *))::before,
html:not([data-mode="classic"]) .prose :where(code):not(:where(pre *))::after {
  content: none;
}

html:not([data-mode="classic"]) .prose :where(code):not(:where(pre *)) {
  padding: 0.1em 0.35em;
  border-radius: 0.25em;
  background: var(--color-paper-2);
  font-weight: 500;
}

.post-meta > * + *,
.post-tags > * + * {
  margin-inline-start: var(--space-sm);
}

.post-nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs) var(--space-lg);
}
</style>
