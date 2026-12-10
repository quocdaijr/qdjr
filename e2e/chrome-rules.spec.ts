import {expect, test, type Page} from '@playwright/test'
import {modeCookie} from './helpers/mode'

// DESIGN.md rules for the shared chrome, checked in each look.

const setMode = (page: Page, mode: string, vibe?: string) =>
  page.context().addCookies([modeCookie(mode), ...(vibe ? [{name: 'vibe', value: vibe, domain: 'localhost', path: '/'}] : [])])

const bandBlur = (page: Page) =>
  page.locator('.site-header').first().evaluate((el) => getComputedStyle(el, '::before').backdropFilter)

/** The colour a custom property resolves to, read off a probe element (same serialisation as computed colours). */
const resolved = (page: Page, prop: string) =>
  page.evaluate((p) => {
    const probe = document.createElement('span')
    probe.style.color = `var(${p})`
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, prop)

test.describe('Glass-Only-Over-Scene: no blur on paper', () => {
  for (const mode of ['cv', 'classic']) {
    test(`${mode}: the header band and corner controls are solid`, async ({page}) => {
      await setMode(page, mode)
      await page.goto('/blog')
      expect(await bandBlur(page)).toBe('none')
      const corner = page.locator('.corner-btn').first()
      expect(await corner.evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none')
    })
  }

  test('vibes: the header band is frosted over the scene', async ({page}) => {
    await setMode(page, 'vibes')
    await page.goto('/blog')
    expect(await bandBlur(page)).toContain('blur')
  })
})

test('the page title wears the vibe display face', async ({page}) => {
  await setMode(page, 'vibes', 'galaxy')
  await page.goto('/blog')
  const font = await page.locator('main h1').first().evaluate((el) => getComputedStyle(el).fontFamily)
  expect(font).toContain('Chakra Petch')
})

test('classic keeps its v3 nav voice: the current page in blue, no underline', async ({page}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'the inline nav is desktop-only')
  await setMode(page, 'classic')
  await page.context().addCookies([{name: 'scheme', value: 'light', domain: 'localhost', path: '/'}])
  await page.goto('/blog')
  const current = page.locator('.site-nav > .site-nav-link.router-link-active').filter({visible: true})
  const style = await current.evaluate((el) => ({color: getComputedStyle(el).color, line: getComputedStyle(el).textDecorationLine}))
  expect(style.color).toBe(await resolved(page, '--vibe-blue-600'))
  expect(style.line).toBe('none')
})

test('the cv sheet has no ticking clock', async ({page}) => {
  await page.goto('/about')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('footer.site-footer p.tracking-wider')).toHaveCount(0)
})

test('the vibes footer keeps its clock', async ({page}) => {
  await setMode(page, 'vibes')
  await page.goto('/blog')
  await expect(page.locator('footer.site-footer p.tracking-wider')).toHaveCount(1)
})
