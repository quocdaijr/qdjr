<template>
  <!-- Pinned while scrolling. Clear at the top of the page; once scrolled, a frosted band
       (main.css .site-header.is-scrolled::before) sets it apart from the content. The band is a
       pseudo-element: backdrop-filter on the header itself would make it the containing block
       of the fixed mobile drawer and clip the drawer to the header box. A trip page shows the band
       from the top: its road scene is busy right under the nav, and the page barely scrolls. -->
  <header class="site-header sticky top-0 z-20 sm:px-4 py-4 lg:px-8 lg:py-6" :class="{'is-scrolled': isScrolled, 'is-over-trip': isOverTrip, 'is-menu-open': isOpenMenu}">
    <div class="hidden md:flex items-center justify-between max-w-(--breakpoint-lg) mx-auto">
      <div class="w-1/12 flex justify-start">
        <NuxtLinkLocale to="/" class="inline-block mb-1">
          <span class="sr-only">{{ $t('nav.home') }}</span>
          <img class="w-10 pt-2" :src="logoSrc" alt="QDJr" width="40" height="40">
        </NuxtLinkLocale>
      </div>
      <!-- The nav keeps its natural width (labels differ per language); search takes the rest. -->
      <!-- On the cv's recruiter pages (/ and /about) search folds to an icon: the menu leads there. -->
      <div v-if="isSearchFolded" class="flex-1 min-w-0 mx-4 flex justify-end">
        <HeaderSearchLink/>
      </div>
      <PostSearch v-else class="flex-1 min-w-0 mx-4"/>
      <NavBar class="shrink-0" device="pc"/>
    </div>
    <!-- Phones, cv and vibes: logo left, then search and the two page links inline; no drawer for two links. -->
    <div v-if="!themeStore.isClassic" class="header-row-mobile md:hidden flex items-center max-w-(--breakpoint-lg) mx-auto px-3">
      <NuxtLinkLocale to="/" class="inline-block shrink-0">
        <span class="sr-only">{{ $t('nav.home') }}</span>
        <img class="w-10" :src="logoSrc" alt="QDJr" width="40" height="40">
      </NuxtLinkLocale>
      <div class="flex-1 min-w-0 flex justify-end">
        <HeaderSearchLink/>
      </div>
      <NavBar class="shrink-0" device="pc"/>
    </div>
    <!-- Phones, classic: the v3.0.0 row, hamburger and drawer left, logo right. -->
    <div v-else class="md:hidden flex items-center max-w-(--breakpoint-lg) mx-auto">
      <div v-click-outside="closeNav" class="w-2/12 flex justify-center">
        <button
          type="button"
          class="header-pill w-10 h-10 ml-1 mr-1 rounded"
          :aria-label="$t('nav.toggleMenu')"
          aria-controls="mobile-nav"
          :aria-expanded="isOpenMenu"
          @click="toggleNav"
        >
          <svg v-if="isOpenMenu" xmlns="http://www.w3.org/2000/svg" class="text-gray-900 dark:text-gray-100"
               viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clip-rule="evenodd"/>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
               class="text-gray-900 dark:text-gray-100">
            <path fill-rule="evenodd"
                  d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                  clip-rule="evenodd"></path>
          </svg>
        </button>
        <!-- Dims the page behind the open drawer; a tap on it closes the drawer. -->
        <div v-if="isOpenMenu" class="nav-scrim" aria-hidden="true" @click="closeNav"></div>
        <div id="mobile-nav" class="nav-mobile" :class="{'is-open': isOpenMenu}">
          <NavBar device="mobile" :method-toggle-nav="closeNav"/>
        </div>
      </div>
      <div v-if="isSearchFolded" class="flex-1 min-w-0 mx-2 flex justify-end">
        <HeaderSearchLink/>
      </div>
      <PostSearch v-else class="flex-1 min-w-0 mx-2"/>
      <div class="w-2/12 flex justify-end">
        <NuxtLinkLocale to="/" class="inline-block">
          <span class="sr-only">{{ $t('nav.home') }}</span>
          <img class="w-10" :src="logoSrc" alt="QDJr" width="40" height="40">
        </NuxtLinkLocale>
      </div>
    </div>
  </header>
</template>

<script>
import NavBar from "~/components/NavBar";
import PostSearch from "~/components/post/Search";
import HeaderSearchLink from "~/components/HeaderSearchLink";
import {TRIP_SCENE_PAGE_NAMES} from "~/utils/sceneMode";

export default {
  name: "Header",
  components: {PostSearch, NavBar, HeaderSearchLink},
  data() {
    return {
      isOpenMenu: false,
      isScrolled: false
    }
  },
  computed: {
    themeStore() {
      return useThemeStore()
    },
    isOverTrip() {
      return TRIP_SCENE_PAGE_NAMES.includes(String(this.$route.name ?? '').split('___')[0])
    },
    isSearchFolded() {
      const page = String(this.$route.name ?? '').split('___')[0]
      return this.themeStore.isCv && (page === 'index' || page === 'about')
    },
    logoSrc() {
      // Fallback to light logo if theme store isn't initialized
      return this.themeStore?.logoSrc || '/logo.svg'
    }
  },
  watch: {
    isOpenMenu(isOpen) {
      // Lock background scrolling while the drawer is open, on <html>: overflow on <body> would
      // make the body a scroll container, and the sticky header would then scroll away with the
      // page, taking the close button with it. An inline style, because useHead rewrites classes.
      document.documentElement.style.overflow = isOpen ? 'hidden' : ''
    }
  },
  mounted() {
    this.onScroll()
    window.addEventListener('scroll', this.onScroll, {passive: true})
  },
  beforeUnmount() {
    document.documentElement.style.overflow = ''
    window.removeEventListener('scroll', this.onScroll)
  },
  methods: {
    onScroll() {
      this.isScrolled = window.scrollY > 0
    },
    toggleNav() {
      this.isOpenMenu = !this.isOpenMenu
    },
    closeNav() {
      this.isOpenMenu = false
    }
  }
}
</script>
