<template>
  <section
    :id="`stop-${index}`"
    :data-stop="index"
    class="stop"
    :class="{'is-active': active}"
    :aria-labelledby="`stop-${index}-title`"
  >
    <div class="stop-panel" :class="{'is-wide': wide}">
      <div class="stop-head" :class="{'is-sticky': stickyTitle}">
        <component :is="`h${level}`" :id="`stop-${index}-title`" class="stop-title font-display">
          {{ title }}
        </component>
      </div>
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
// stickyTitle: for a stop taller than the screen, so its title stays in view under the header.
withDefaults(defineProps<{index: number; title: string; level?: 1 | 2; active?: boolean; wide?: boolean; stickyTitle?: boolean}>(), {
  level: 2,
  active: false,
  wide: false,
  stickyTitle: false
})
</script>

<style scoped>
/* Hallmark · macrostructure: Narrative Workflow · F4 step knobs: numbering=none (section titles), layout=vertical stack, connector=none
 * section head: heading only · design-system: DESIGN.md · designed-as-app */
.stop {
  display: grid;
  align-content: center;
  min-height: 100svh;
  padding: var(--space-xl) 0;
  scroll-margin-top: var(--space-xl);
}

/* Frosted paper panel (50 % paper + 18 px blur, DESIGN.md § Surfaces): the
   scene shows through softly.
   Once the journey is live (.is-live, set on mount), a stop waits, half dimmed
   and slightly low, until it is the centred one; then the panel settles and its
   contents follow in a short stagger. Only opacity and transform move. Before
   that (no JS, before hydration) every stop is fully readable. */
.stop-panel {
  --stop-pad-y: var(--space-lg);
  --stop-pad-x: var(--space-md);

  max-width: 65ch;
  padding: var(--stop-pad-y) var(--stop-pad-x);
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-card);
  background: color-mix(in oklch, var(--color-paper) 50%, transparent);
  backdrop-filter: blur(18px) saturate(1.3);
  color: var(--color-ink);
  transition: opacity var(--dur-long) var(--ease-out), transform var(--dur-long) var(--ease-out);
}

.is-live .stop:not(.is-active) .stop-panel {
  opacity: 0.5;
  transform: translateY(16px);
}

/* No blur support, or the reader asked for less transparency: solid paper. */
@supports not (backdrop-filter: blur(1px)) {
  .stop-panel {
    background: var(--color-paper);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .stop-panel {
    background: var(--color-paper);
  }
}

/* A stop holding its own sub-navigation (the projects picker) needs the room. */
.stop-panel.is-wide {
  max-width: 46rem;
}

.stop-panel > * {
  transition: transform var(--dur-long) var(--ease-out);
}

.stop-panel > :nth-child(2) { transition-delay: 60ms; }
.stop-panel > :nth-child(3) { transition-delay: 120ms; }
.stop-panel > :nth-child(4) { transition-delay: 180ms; }
.stop-panel > :nth-child(5) { transition-delay: 240ms; }
.stop-panel > :nth-child(6) { transition-delay: 300ms; }
.stop-panel > :nth-child(n + 7) { transition-delay: 360ms; }

.is-live .stop:not(.is-active) .stop-panel > * {
  transform: translateY(8px);
}

.stop-title {
  margin: 0 0 var(--space-md);
  font-size: var(--text-xl);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  min-width: 0;
}

/* A long stop keeps its title under the header while it scrolls. The head is
   the scroll-state container; its title turns into a solid band spanning the
   panel only while stuck (solid, so no text shows through). Without scroll-state
   queries the band is always on. */
.stop-head.is-sticky {
  position: sticky;
  top: 4.75rem; /* the mobile header row */
  z-index: 1;
  container-type: scroll-state;
  margin-inline: calc(-1 * var(--stop-pad-x));
}

.stop-head.is-sticky > .stop-title {
  margin-bottom: var(--space-sm);
  padding: var(--space-2xs) var(--stop-pad-x);
  border-radius: var(--radius-card) var(--radius-card) 0 0;
}

@supports not (container-type: scroll-state) {
  .stop-head.is-sticky > .stop-title {
    background: var(--color-paper);
  }
}

@container scroll-state(stuck: top) {
  .stop-title {
    background: var(--color-paper);
    box-shadow: 0 var(--space-3xs) var(--space-sm) color-mix(in oklch, var(--color-ink) 8%, transparent);
  }
}

h1.stop-title {
  font-size: var(--text-2xl);
}

@media (width >= 48rem) {
  .stop-head.is-sticky {
    top: 5.25rem; /* the md header row (py-4) */
  }
}

@media (width >= 64rem) {
  .stop-head.is-sticky {
    top: 6.25rem; /* the lg header row (py-6) */
  }
}

@media (width >= 60rem) {
  .stop-panel {
    --stop-pad-y: var(--space-xl);
    --stop-pad-x: var(--space-lg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .stop-panel,
  .stop-panel > * {
    transform: none;
    transition-duration: 150ms;
    transition-delay: 0ms;
  }
}
</style>
