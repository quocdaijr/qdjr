import {describe, expect, test} from 'vitest'
import {PROFILE_CONTENT} from '~/data/profile'
import {pickProfileContent} from '~/utils/profileContent'

describe('pickProfileContent', () => {
  test('returns the locale entry when it looks like ProfileContent', () => {
    const content = {vi: PROFILE_CONTENT.vi, en: PROFILE_CONTENT.en}
    expect(pickProfileContent(content, 'en')).toBe(content.en)
  })

  test('returns null for missing, non-object or incomplete content', () => {
    expect(pickProfileContent(undefined, 'vi')).toBeNull()
    expect(pickProfileContent(null, 'vi')).toBeNull()
    expect(pickProfileContent({}, 'vi')).toBeNull()
    expect(pickProfileContent({vi: {profile: {name: 'x'}}}, 'vi')).toBeNull()
    expect(pickProfileContent({vi: 'nope'}, 'vi')).toBeNull()
  })

  test('the quote is always the English original, whatever the API holds for vi', () => {
    const translated = {...PROFILE_CONTENT.vi, quote: {text: 'Giải quyết vấn đề trước, rồi mới viết code', author: 'John Johnson'}}
    const content = {vi: translated, en: PROFILE_CONTENT.en}
    expect(pickProfileContent(content, 'vi')!.quote).toEqual(PROFILE_CONTENT.en.quote)
    expect(content.vi.quote.text).toBe('Giải quyết vấn đề trước, rồi mới viết code') // the API blob is not mutated
  })

  test('without an English entry the locale keeps its own quote', () => {
    expect(pickProfileContent({vi: PROFILE_CONTENT.vi}, 'vi')!.quote).toEqual(PROFILE_CONTENT.vi.quote)
  })
})
