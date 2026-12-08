import type {ProfileContent} from '~/data/profile'

const SECTIONS: ReadonlyArray<keyof ProfileContent> = ['profile', 'quote', 'skills', 'otherSkills', 'timeline', 'projects', 'contact']

/**
 * The ProfileContent for a locale out of the API's opaque `profile.content`
 * blob ({"vi": …, "en": …}), or null when it is missing or not shaped like one.
 * Callers fall back to the bundled copy on null, so a half-edited blob in the
 * admin can never blank the home page.
 */
export function pickProfileContent(content: unknown, locale: string): ProfileContent | null {
  if (!content || typeof content !== 'object') return null
  const entry = (content as Record<string, unknown>)[locale]
  if (!entry || typeof entry !== 'object') return null
  const hasAll = (value: unknown): value is ProfileContent =>
    !!value && typeof value === 'object' && SECTIONS.every((key) => key in (value as Record<string, unknown>))
  if (!hasAll(entry)) return null
  // A quote is cited in its own words, never translated: every language shows the English one.
  const english = (content as Record<string, unknown>).en
  return hasAll(english) && locale !== 'en' ? {...entry, quote: english.quote} : entry
}
