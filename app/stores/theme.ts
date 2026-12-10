// Theme = mode (classic | cv | vibes, persisted) + vibe (user choice, persisted)
// + dark mode: the visitor's light/dark choice when they made one (persisted),
// otherwise the Vietnam clock in vibes mode and the OS colour scheme in classic and cv mode.
import {defineStore} from 'pinia'
import {isNightInVietnam} from '~/utils/vnTime'

export type Vibe = 'terminal' | 'cartoon' | 'galaxy'

// Cartoon first and the default; the coding (terminal) vibe last.
export const VIBES: readonly Vibe[] = ['cartoon', 'galaxy', 'terminal'] as const
export const DEFAULT_VIBE: Vibe = 'cartoon'
export const VIBE_STORAGE_KEY = 'vibe'

// Presentation mode: the classic (pre-three.js v3.0.0) look, the plain CV
// (both fast, no scene) or the three.js vibes.
export type Mode = 'classic' | 'cv' | 'vibes'
export const MODES: readonly Mode[] = ['classic', 'cv', 'vibes'] as const
export const DEFAULT_MODE: Mode = 'cv' // the plain cv by default; classic and vibes are one switch away
export const MODE_STORAGE_KEY = 'mode'

// A light/dark choice made with the corner switch; absent = follow the clock or the OS.
export type Scheme = 'light' | 'dark'
export const SCHEME_STORAGE_KEY = 'scheme'

const CLOCK_INTERVAL_MS = 60_000
export const SCHEME_QUERY = '(prefers-color-scheme: dark)'
const COOKIE_MAX_AGE_S = 60 * 60 * 24 * 365

// localStorage is the client's record; a cookie mirrors it so the server
// renders the same mode and vibe (plugins/theme.ts).
function persist(key: string, value: string) {
  localStorage.setItem(key, value)
  document.cookie = `${key}=${value}; path=/; max-age=${COOKIE_MAX_AGE_S}; samesite=lax`
}

export function isVibe(value: unknown): value is Vibe {
  return typeof value === 'string' && (VIBES as readonly string[]).includes(value)
}

export function isScheme(value: unknown): value is Scheme {
  return value === 'light' || value === 'dark'
}

export function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && (MODES as readonly string[]).includes(value)
}

export interface ThemeState {
  mode: Mode
  vibe: Vibe
  scheme: Scheme | null
  isDarkMode: boolean
  isInitialized: boolean
}

export const useThemeStore = defineStore('theme', {
  state: (): ThemeState => ({
    mode: DEFAULT_MODE,
    vibe: DEFAULT_VIBE,
    scheme: null,
    isDarkMode: false,
    isInitialized: false
  }),

  getters: {
    isClassic: (state): boolean => state.mode === 'classic',
    isCv: (state): boolean => state.mode === 'cv',
    isVibes: (state): boolean => state.mode === 'vibes',
    currentTheme: (state): 'dark' | 'light' => (state.isDarkMode ? 'dark' : 'light'),
    logoSrc: (state): string => (state.isDarkMode ? '/logo-dark.svg' : '/logo.svg')
  },

  actions: {
    // Restore the saved mode and vibe (if valid) and evaluate dark mode once:
    // the clock in vibes mode, the OS scheme (prefersDark) otherwise.
    initializeTheme(now: Date = new Date(), prefersDark = false) {
      if (import.meta.client && !this.isInitialized) {
        const savedMode = localStorage.getItem(MODE_STORAGE_KEY)
        this.mode = isMode(savedMode) ? savedMode : this.mode
        persist(MODE_STORAGE_KEY, this.mode)
        const saved = localStorage.getItem(VIBE_STORAGE_KEY)
        this.vibe = isVibe(saved) ? saved : this.vibe
        persist(VIBE_STORAGE_KEY, this.vibe)
        const scheme = localStorage.getItem(SCHEME_STORAGE_KEY)
        // A cookie-only choice (the server read it) survives an empty localStorage.
        this.scheme = isScheme(scheme) ? scheme : this.scheme
        if (this.scheme) persist(SCHEME_STORAGE_KEY, this.scheme)
        this.isDarkMode = this.darkFor(now, prefersDark)
        this.applyTheme()
        this.isInitialized = true
      }
    },

    // Switching also re-derives dark mode under the new rule (the clock for
    // vibes, the OS scheme otherwise) so a night-time visitor leaving the vibes does
    // not keep a dark CV on a light OS until the next reload.
    setMode(mode: Mode) {
      if (!isMode(mode)) return
      this.mode = mode
      if (import.meta.client) {
        persist(MODE_STORAGE_KEY, mode)
        this.isDarkMode = this.darkFor(new Date(), window.matchMedia(SCHEME_QUERY).matches)
      }
      this.applyTheme()
    },

    // The visitor's choice first, then the clock (vibes) or the OS scheme.
    darkFor(now: Date, prefersDark: boolean): boolean {
      if (this.scheme) return this.scheme === 'dark'
      return this.mode === 'vibes' ? isNightInVietnam(now) : prefersDark
    },

    setScheme(scheme: Scheme) {
      if (!isScheme(scheme)) return
      this.scheme = scheme
      if (import.meta.client) persist(SCHEME_STORAGE_KEY, scheme)
      this.isDarkMode = scheme === 'dark'
      this.applyTheme()
    },

    // "Auto": forget the choice, so the clock (vibes) or the OS scheme rules again.
    clearScheme() {
      this.scheme = null
      if (import.meta.client) {
        localStorage.removeItem(SCHEME_STORAGE_KEY)
        document.cookie = `${SCHEME_STORAGE_KEY}=; path=/; max-age=0; samesite=lax`
        this.isDarkMode = this.darkFor(new Date(), window.matchMedia(SCHEME_QUERY).matches)
      }
      this.applyTheme()
    },

    setVibe(vibe: Vibe) {
      if (!isVibe(vibe)) return
      this.vibe = vibe
      if (import.meta.client) persist(VIBE_STORAGE_KEY, vibe)
      this.applyTheme()
    },

    // Vibes mode: dark follows the Vietnam clock (called once a minute by
    // startClock()). Classic and CV mode: the OS scheme (syncScheme).
    syncClock(now: Date = new Date()) {
      if (this.mode !== 'vibes' || this.scheme) return
      this.isDarkMode = isNightInVietnam(now)
      this.applyTheme()
    },

    syncScheme(prefersDark: boolean) {
      if (this.mode === 'vibes' || this.scheme) return
      this.isDarkMode = prefersDark
      this.applyTheme()
    },

    applyTheme() {
      if (import.meta.client) {
        const html = document.documentElement
        html.classList.toggle('dark', this.isDarkMode)
        html.dataset.mode = this.mode
        if (this.mode === 'vibes') html.dataset.vibe = this.vibe
        else delete html.dataset.vibe
        // data-scheme turns off the OS media-query dark in tokens.css: the choice rules.
        if (this.scheme) html.dataset.scheme = this.scheme
        else delete html.dataset.scheme
      }
    },

    // Returns a stop function so callers (and tests) can clear the interval.
    startClock(intervalMs: number = CLOCK_INTERVAL_MS): () => void {
      let stop = () => {}
      if (import.meta.client) {
        const id = setInterval(() => this.syncClock(), intervalMs)
        stop = () => clearInterval(id)
      }
      return stop
    }
  }
})
