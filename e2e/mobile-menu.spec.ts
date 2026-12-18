import type { Page} from '@playwright/test';
import {expect, test} from '@playwright/test'
import {modeCookie} from './helpers/mode'

const HAMBURGER = 'header button.w-10.h-10'
const DRAWER = '.nav-mobile'
// `d` of the close (X) icon path, rendered only while the menu is open
const CLOSE_ICON = `${HAMBURGER} svg path[d^="M4.293"]`

/** Left edge of the drawer: 0 when fully slid in, negative while parked off-screen. */
const drawerX = async (page: Page) => (await page.locator(DRAWER).boundingBox())?.x

/**
 * Regression: clicking the hamburger used to open and immediately close the drawer within
 * the same click. Re-rendering the v-if icon detached the click's e.target, which made the
 * v-click-outside guard (el.contains(target)) report "outside" and run closeNav().
 *
 * This only reproduces with a real browser event — a synthetic dispatchEvent runs inside a
 * single JS stack, so Vue's re-render never flushes mid-propagation.
 */
// Only classic keeps the v3.0.0 drawer on phones; cv and vibes put the two links in the header row.
test.describe('mobile nav drawer (classic)', () => {
  test.beforeEach(async ({page}) => {
    await page.context().addCookies([modeCookie('classic')])
    await page.goto('/')
    await page.waitForLoadState('networkidle') // hydrated: the click must reach Vue
    await expect(page.locator(HAMBURGER)).toBeVisible()
  })

  test('opens when the hamburger is clicked and stays open', async ({page}) => {
    expect(await drawerX(page)).toBeLessThan(0)

    await page.click(HAMBURGER)

    // fully slid in: left edge flush with the viewport, and it stays there
    await expect.poll(() => drawerX(page)).toBe(0)
    await expect(page.locator(CLOSE_ICON)).toBeVisible()
    await page.waitForTimeout(500)
    expect(await drawerX(page)).toBe(0)
  })

  test('closes when the hamburger is clicked again', async ({page}) => {
    await page.click(HAMBURGER)
    await expect.poll(() => drawerX(page)).toBe(0)

    await page.click(HAMBURGER)

    await expect.poll(() => drawerX(page)).toBeLessThan(0)
    await expect(page.locator(CLOSE_ICON)).toBeHidden()
  })

  test('closes when clicking outside the drawer', async ({page}) => {
    await page.click(HAMBURGER)
    await expect.poll(() => drawerX(page)).toBe(0)

    // The open drawer is w-11/12, so the only region outside it is the strip down the
    // right-hand edge. Click there, clear of the header row.
    const viewport = page.viewportSize()!
    await page.mouse.click(viewport.width - 8, 700)

    await expect.poll(() => drawerX(page)).toBeLessThan(0)
  })

  test('navigates and closes when a drawer link is clicked', async ({page}) => {
    await page.click(HAMBURGER)
    await expect.poll(() => drawerX(page)).toBe(0)

    await page.click(`${DRAWER} a[href="/blog"]`)

    await expect(page).toHaveURL(/\/blog\/?$/)
    await expect.poll(() => drawerX(page)).toBeLessThan(0)
  })

  for (const mode of ['classic']) {
    // Regression: overflow:hidden on <body> made it a scroll container, so the sticky header
    // scrolled away with the page and the open drawer had no close button on screen.
    test(`opened after scrolling, the header and its close button stay on screen (${mode})`, async ({page}) => {
      await page.context().addCookies([modeCookie(mode)])
      await page.goto('/en/about')
      await page.waitForLoadState('networkidle')
      await page.evaluate(() => window.scrollTo(0, 400))
      await page.locator(HAMBURGER).click()
      await expect.poll(() => drawerX(page)).toBe(0)
      await expect(page.locator(CLOSE_ICON)).toBeInViewport()
      expect((await page.locator('body header').first().boundingBox())?.y).toBe(0)
      await page.locator(HAMBURGER).click()
      await expect.poll(() => drawerX(page)).toBeLessThan(0)
    })
  }

  test('the open drawer is not covered by the corner settings toggle (classic)', async ({page}) => {
    await page.context().addCookies([modeCookie('classic')])
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle')
    await page.locator(HAMBURGER).click()
    await expect.poll(() => drawerX(page)).toBe(0)
    const box = (await page.locator('.corner-toggle').boundingBox())!
    const topIsCorner = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('.corner-controls'), [box.x + box.width / 2, box.y + box.height / 2])
    expect(topIsCorner).toBe(false)
  })

  test('drawer content is hidden from assistive tech and tab order while closed', async ({page}) => {
    await expect(page.locator(`${DRAWER} a[href="/blog"]`)).toBeHidden()
  })
})

for (const mode of ['cv', 'vibes']) {
  test(`phones in ${mode} show the logo left and Blog and About in the header row, no drawer`, async ({page}) => {
    await page.context().addCookies([modeCookie(mode)])
    await page.goto('/en/blog')
    await page.waitForLoadState('networkidle')
    await expect(page.locator(HAMBURGER)).toHaveCount(0)
    await expect(page.locator(DRAWER)).toHaveCount(0)
    const row = page.locator('.header-row-mobile')
    const logo = (await row.getByRole('link', {name: 'Home'}).boundingBox())!
    const blog = row.getByRole('link', {name: 'Blog', exact: true})
    const about = row.getByRole('link', {name: 'About'})
    await expect(blog).toBeVisible()
    await expect(about).toBeVisible()
    expect(logo.x).toBeLessThan((await blog.boundingBox())!.x)
    // The whole row fits the phone: nothing spills past the right edge.
    expect((await about.boundingBox())!.x + (await about.boundingBox())!.width).toBeLessThanOrEqual(page.viewportSize()!.width)
    await about.click()
    await expect(page).toHaveURL(/\/en\/about\/?$/)
  })
}
