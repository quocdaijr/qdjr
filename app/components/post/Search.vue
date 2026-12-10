<template>
  <div class="flex justify-center">
    <form :action="localePath('/blog/search')" role="search" class="post-search" @submit.prevent="submit">
      <label :for="inputId" class="sr-only">{{ t('search.label') }}</label>
      <input :id="inputId" ref="input" v-model="q" name="q" type="search" class="post-search-input"
             :placeholder="t('search.placeholder')">
      <button type="submit" class="post-search-submit" :aria-label="t('search.submit')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
          <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4"/>
        </svg>
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
defineOptions({name: 'PostSearch'})

// inputId: the header's field is #site-search; a second field on the search page needs its own id.
// autofocus: the search page focuses its field when there is no query yet.
const props = withDefaults(defineProps<{inputId?: string; autofocus?: boolean}>(), {inputId: 'site-search', autofocus: false})
const input = ref<HTMLInputElement | null>(null)
onMounted(() => {
  if (props.autofocus) input.value?.focus()
})

// This form used to submit to /search — a route that has never existed, so the
// header search box 404'd on every use. It now searches the blog (posts from the qdjr-admin API).
//
// Keeping `action` and `name="q"` means it still works with JS disabled; the
// @submit.prevent handler upgrades that to a client-side transition.
//
// The old `data()` also read this.$route at construction: it never updated, and
// it depended on a vue-router global property in a component that Header.vue
// renders on every route.
const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()
const {t} = useI18n()

const q = ref(String(route.query.q ?? ''))

// Header.vue renders two instances (desktop and mobile); keep both in sync with
// the URL.
watch(
  () => route.query.q,
  (value) => {
    q.value = String(value ?? '')
  }
)

function submit() {
  const term = q.value.trim()
  if (!term) return
  router.push({path: localePath('/blog/search'), query: {q: term}})
}
</script>

<style scoped>
/* Hallmark · component: search · genre: per mode (DESIGN.md) · theme: locked DESIGN.md · states: 8 · contrast: pass · v2.0.0
   A quiet field the menu's height: hairline border, ink on focus, a small outline icon.
   waive: disabled, loading, error, success: it submits to the results page, which owns those states */
.post-search {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 26rem;
  height: 2.75rem;
  padding: 0 var(--space-3xs) 0 var(--space-sm);
  border: var(--rule-hair) solid var(--color-rule);
  border-radius: var(--radius-pill);
  background: color-mix(in oklch, var(--color-paper) 85%, transparent);
  backdrop-filter: blur(8px);
  color: var(--color-ink);
  transition: border-color var(--dur-micro) var(--ease-out);
}

[data-mode="cv"] .post-search {
  background: var(--reading-ground);
  backdrop-filter: none;
}

.post-search:hover {
  border-color: var(--color-muted);
}

.post-search:focus-within {
  border-color: var(--color-ink);
}

.post-search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: var(--text-sm);
  outline: none;
}

.post-search-input::placeholder {
  color: var(--color-muted);
}

.post-search-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--radius-pill);
  color: var(--color-muted);
  transition: color var(--dur-micro) var(--ease-out);
}

.post-search-submit:hover {
  color: var(--color-ink);
}

.post-search-submit:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: -2px;
}

.post-search-submit:active {
  transform: translateY(1px);
}

.post-search-submit svg {
  width: 1.125rem;
  height: 1.125rem;
}
</style>
