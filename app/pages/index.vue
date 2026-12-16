<template>
  <ClassicHome v-if="store.isClassic"/>
  <CvIntro v-else-if="store.isCv"/>
  <section v-else class="hero">
    <h1 class="hero-display font-display reveal" :style="{'--i': 0}">{{ content.profile.displayName }}</h1>
    <p class="hero-role reveal" :style="{'--i': 1}">{{ content.profile.role }}</p>
    <!-- How to reach me, as on the cv home (cv/Intro.vue): the rows that are links. -->
    <p class="hero-contact reveal" :style="{'--i': 1}">
      <a v-for="row in contactLinks" :key="row.label" :href="row.href" class="link">{{ row.value }}</a>
    </p>
    <blockquote class="hero-quote reveal" :style="{'--i': 2}">
      <p>“{{ content.quote.text }}.”</p>
      <footer>— {{ content.quote.author }}</footer>
    </blockquote>
    <nav class="hero-links reveal" :style="{'--i': 3}" :aria-label="t('home.primary')">
      <!-- A recruiter who lands in vibes still gets the printable CV in one tap. It switches the look,
           so it says so (the corner panel switches back); CV first, as on the cv home. -->
      <NuxtLinkLocale v-if="store.isVibes" to="/about" class="link hero-cv" @click="store.setMode('cv')">{{ t('home.cvLook') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/about" class="link">{{ t('home.about') }}</NuxtLinkLocale>
      <NuxtLinkLocale to="/blog" class="link">{{ t('home.blog') }}</NuxtLinkLocale>
    </nav>
    <div v-if="store.isVibes" class="hero-vibes reveal" :style="{'--i': 4}">
      <p class="hero-vibes-label">{{ t('vibe.pick') }}</p>
      <VibeSwitch/>
    </div>
  </section>
</template>

<script setup lang="ts">
const {t} = useI18n()
const content = useProfile()
const store = useThemeStore()
const contactLinks = computed(() => content.value.contact.filter((row) => row.href))

// The link preview of the home page: who this is, not the old "small blog" default (nuxt.config).
useSeoMeta({
  title: () => `${content.value.profile.displayName} · ${content.value.profile.role}`,
  description: () => `${content.value.profile.displayName}: ${content.value.profile.role}. ${content.value.profile.summary}`,
  ogTitle: () => `${content.value.profile.displayName} · ${content.value.profile.role}`,
  ogDescription: () => content.value.profile.summary
})
</script>

<style scoped>
/* Hallmark · macrostructure: Marquee Hero · H1 knobs: size=xl, alignment=left-bias, underlay=none
 * nav: shared header · footer: Ft2 · enrichment: three.js canvas (layout) · design-system: DESIGN.md · designed-as-app */
.hero {
  display: grid;
  align-content: center;
  gap: var(--space-md);
  min-height: 60svh;
  padding: var(--space-2xl) var(--space-sm) var(--space-xl);
  color: var(--color-ink);
}

.hero-display {
  margin: 0;
  font-size: var(--step-display);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
  min-width: 0;
}

/* Terminal vibe: the N8 prompt, as a typographic cue only. */
[data-vibe="terminal"] .hero-display::before {
  content: "$ whoami" / ""; /* decorative: keep it out of the h1 accessible name */
  display: block;
  margin-bottom: var(--space-2xs);
  font-size: var(--step-md);
  font-weight: 400;
  letter-spacing: 0;
  color: var(--color-accent);
}

.hero-role {
  margin: 0;
  font-size: var(--step-md);
  color: var(--color-muted);
}

.hero-contact {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2xs) var(--space-md);
  margin: 0;
  font-size: var(--text-sm);
}

/* No side stripe: the quotation marks hang outside the text's edge instead. */
.hero-quote {
  max-width: 48ch;
  margin: var(--space-sm) 0 0;
  font-size: var(--text-base);
  font-style: italic;
}

.hero-quote p {
  text-indent: -0.45em;
}

.hero-quote p,
.hero-quote footer {
  margin: 0;
}

.hero-quote footer {
  margin-top: var(--space-3xs);
  font-style: normal;
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.hero-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
  margin-top: var(--space-sm);
  font-size: var(--step-md);
}

.hero-vibes {
  display: grid;
  gap: var(--space-2xs);
  justify-items: start;
  margin-top: var(--space-lg);
}

.hero-vibes-label {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-muted);
}
</style>
