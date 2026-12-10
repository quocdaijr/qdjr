<template>
  <!-- Search folded to a 44px icon: a link to the search page, where the field is. -->
  <NuxtLinkLocale to="/blog/search" class="header-search-link" :aria-label="$t('search.label')">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
      <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4"/>
    </svg>
  </NuxtLinkLocale>
</template>
