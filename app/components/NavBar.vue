<template>
  <nav v-if="device === 'mobile'" class="drawer-nav">
    <NuxtLinkLocale to="/blog" class="drawer-link" @click="methodToggleNav">
      <span>{{ $t('nav.blog') }}</span>
    </NuxtLinkLocale>
    <NuxtLinkLocale to="/about" class="drawer-link" @click="methodToggleNav">
      <span>{{ $t('nav.about') }}</span>
    </NuxtLinkLocale>
  </nav>
  <nav v-else class="site-nav flex justify-end items-center gap-1">
    <NuxtLinkLocale to="/blog" class="site-nav-link">
      <span>{{ $t('nav.blog') }}</span>
    </NuxtLinkLocale>
    <NuxtLinkLocale to="/about" class="site-nav-link">
      <span>{{ $t('nav.about') }}</span>
    </NuxtLinkLocale>
  </nav>
</template>

<script>
export default {
  name: "NavBar",
  props: {
    device: {
      type: String,
      default: 'pc'
    },
    methodToggleNav: {
      type: Function,
      default: () => {
      }
    }
  }
}
</script>
