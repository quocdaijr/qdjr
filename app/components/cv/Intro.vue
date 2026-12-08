<template>
  <section class="cv-intro">
    <div class="cv-intro-text">
      <h1 class="cv-intro-name font-display">{{ content.profile.displayName }}</h1>
      <p class="cv-intro-role">{{ content.profile.role }}</p>
      <p class="cv-intro-summary">{{ content.profile.summary }}</p>
      <p class="cv-intro-contact">
        <a v-for="row in contactLinks" :key="row.label" :href="row.href" class="link">{{ row.value }}</a>
      </p>
      <nav class="cv-intro-links" :aria-label="t('home.primary')">
        <NuxtLinkLocale to="/about" class="cv-intro-action cv-intro-action-primary">{{ t('home.cv') }}</NuxtLinkLocale>
        <NuxtLinkLocale to="/blog" class="cv-intro-action">{{ t('home.blog') }}</NuxtLinkLocale>
      </nav>
    </div>
    <img :src="content.profile.photo" :alt="content.profile.photoAlt" width="224" height="224" class="cv-photo">
  </section>
</template>

<script setup lang="ts">
defineOptions({name: 'CvIntro'})

const {t} = useI18n()
const content = useProfile()
// The rows that are links: phone and email. The social icons live in the footer.
const contactLinks = computed(() => content.value.contact.filter((row) => row.href))
</script>

<style scoped>
/* The plain intro, centred on the page: who, what, how to reach me and where
   to go next beside the photo; stacked, photo first, on a narrow screen. */
.cv-intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  gap: var(--space-lg);
  max-width: 56rem;
  min-height: 60svh;
  margin: 0 auto;
  padding: var(--space-xl) var(--space-sm);
  color: var(--color-ink);
  text-align: center;
}

.cv-photo {
  order: -1;
  width: 9rem;
  height: 9rem;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 var(--space-3xs) var(--color-paper), 0 0 0 calc(var(--space-3xs) + 1px) var(--color-rule);
}

.cv-intro-text {
  display: grid;
  gap: var(--space-sm);
  min-width: 0;
}

.cv-intro-name {
  margin: 0;
  font-size: var(--text-2xl);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: break-word;
  min-width: 0;
}

.cv-intro-role {
  margin: 0;
  font-size: var(--text-md);
  color: var(--color-muted);
}

.cv-intro-summary {
  max-width: 60ch;
  margin: 0;
  line-height: 1.6;
}

.cv-intro-contact {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2xs) var(--space-md);
  margin: 0;
  font-size: var(--text-sm);
}

.cv-intro-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-xs);
  margin-top: var(--space-xs);
}

/* States: default · hover · focus-visible · active. One filled action, one outlined. */
.cv-intro-action {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 var(--space-md);
  border: var(--rule-hair) solid var(--color-ink);
  border-radius: var(--radius-pill);
  color: var(--color-ink);
  font-weight: 600;
  text-decoration: none;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}

.cv-intro-action:hover {
  background: color-mix(in oklch, var(--color-ink) 8%, transparent);
}

.cv-intro-action:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.cv-intro-action:active {
  transform: translateY(1px);
}

.cv-intro-action-primary {
  background: var(--color-ink);
  color: var(--color-paper);
}

.cv-intro-action-primary:hover {
  background: color-mix(in oklch, var(--color-ink) 85%, var(--color-paper));
}

@media (width >= 48rem) {
  .cv-intro {
    grid-template-columns: minmax(0, 1fr) auto;
    place-items: center start;
    gap: var(--space-xl);
    text-align: start;
  }

  .cv-photo {
    order: 0;
    width: 14rem;
    height: 14rem;
  }

  .cv-intro-contact,
  .cv-intro-links {
    justify-content: flex-start;
  }
}
</style>
