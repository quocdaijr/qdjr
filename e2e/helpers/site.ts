// The site under test: the local dev server by default, or any deployment
// (E2E_BASE_URL=https://qdjr.dev), so cookies and URL checks follow it.
export const BASE_URL = (process.env.E2E_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')
export const IS_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE_URL)

/** A cookie for the site under test, whatever its host. */
export const siteCookie = (name: string, value: string) => ({name, value, url: BASE_URL})

/** The site's root URL, optionally with a trailing slash, as a pattern for toHaveURL. */
export const ROOT_URL = new RegExp(`^${BASE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/?$`)

// window.__qdjrScene (VibeScene.vue) exists only in dev builds; checks that read
// the live scene through it skip against a deployed site.
export const HAS_SCENE_HOOK = IS_LOCAL
export const NO_SCENE_HOOK = 'the scene hook exists only in dev builds'
