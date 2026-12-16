<template>
  <div class="w-full">
    <!-- The three.js canvas is fixed at z-0, above the opaque body background
         and below the content column (z-10). In vibes mode every page carries
         the vibe scene (a trip page its own road); in cv mode only a trip page
         draws its road (utils/sceneMode.ts). One instance in the layout keeps
         the WebGL context alive across pages. It mounts — and its three.js
         chunk downloads — only once the page has loaded and gone idle, so the
         text paints and answers input first. -->
    <LazyVibeScene v-if="hasScene && sceneReady" @drawn="sceneDrawn = true"/>
    <!-- While the scene downloads and compiles: a small spinner, so the wait reads as loading, not a hang. -->
    <p v-if="hasScene && !sceneDrawn" class="scene-loading" role="status">
      <span class="scene-loading-ring" aria-hidden="true"></span>
      {{ $t('scene.loading') }}
    </p>
    <!-- Pages without panels of their own read straight over the scene, as on /: a full-screen veil softens and blurs it behind the text. -->
    <div v-if="readOverScene" class="scene-veil" aria-hidden="true"></div>
    <div class="relative z-10 max-w-3xl px-2 mx-auto sm:px-6 xl:max-w-5xl xl:px-0">
      <div class="flex flex-col justify-between min-h-screen">
        <Header/>
        <main class="grow text-gray-700" :class="{'reads-over-scene': readOverScene, 'font-medium': store.isClassic}">
          <slot />
        </main>
        <Footer/>
      </div>
    </div>
    <CornerControls/>
  </div>
</template>

<script setup>
import {readDeviceTier, SCENE_SETTLE_MS} from '~/scenes/deviceTier'
import {useThemeStore} from '~/stores/theme'
import {hasSceneFor, readsOverSceneFor} from '~/utils/sceneMode'

// Clicks on 3D scene objects become navigation (see useSceneNavigation).
useSceneNavigation()

const store = useThemeStore()
const route = useRoute()
const getRouteBaseName = useRouteBaseName()
const routeName = computed(() => String(getRouteBaseName(route) ?? ''))
// Vibes mode: every page (DESIGN.md § Components › Scenes); cv mode: trip pages only.
const hasScene = computed(() => hasSceneFor(store.mode, routeName.value))
const sceneReady = ref(false)
const sceneDrawn = ref(false)
// Leaving the scene's modes unmounts it; coming back shows the cue again.
watch(hasScene, (has) => {
  if (!has) sceneDrawn.value = false
})
let cancelScene = () => {}
onMounted(() => (cancelScene = whenIdle(() => (sceneReady.value = true), {settle: SCENE_SETTLE_MS[readDeviceTier()]})))
onBeforeUnmount(() => cancelScene())
const readOverScene = computed(() => readsOverSceneFor(store.mode, routeName.value))

// Set body attributes for theme styling
useHead({
  bodyAttrs: {
    class: 'bg-gray-50 dark:bg-gray-900'
  }
})
</script>
