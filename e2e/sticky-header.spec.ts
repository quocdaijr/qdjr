import {expect, test} from '@playwright/test'
import {enableVibes, modeCookie} from './helpers/mode'

// The top menu stays pinned to the viewport while the page scrolls, in every mode.
test.describe('sticky header', () => {
  for (const [mode, path] of [['cv', '/'], ['cv', '/about'], ['cv', '/blog'], ['classic', '/'], ['classic', '/about']]) {
    test(`stays at the top after scrolling ${path} (${mode})`, async ({page}) => {
      await page.context().addCookies([modeCookie(mode)])
      // A short window, so every page overflows it: classic's home fits a whole phone screen.
      await page.setViewportSize({width: page.viewportSize()!.width, height: 480})
      await page.goto(path)
      const header = page.locator('body header').first()
      await expect(header).toBeVisible()
      await page.waitForLoadState('networkidle')

      await page.mouse.wheel(0, 3000)
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)

      await expect(header).toBeInViewport()
      expect((await header.boundingBox())?.y).toBe(0)
    })
  }

  for (const look of ['cv', 'terminal', 'cartoon', 'galaxy']) {
    test(`the pinned header is clear at the top and gains a frosted band once scrolled (${look})`, async ({page}, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'desktop nav')
      if (look === 'cv') await page.context().addCookies([modeCookie('cv')])
      else {
        await enableVibes(page)
        await page.addInitScript((v) => localStorage.setItem('vibe', v), look)
      }
      await page.goto('/about')
      await page.waitForLoadState('networkidle')
      const header = page.locator('body header').first()
      const band = () => header.evaluate((el) => {
        const style = getComputedStyle(el, '::before')
        return {opacity: Number(style.opacity), alpha: Number(style.backgroundColor.match(/[\d.]+/g)!.at(-1))}
      })
      expect(await header.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
      expect((await band()).opacity).toBe(0)
      await page.mouse.wheel(0, 600)
      await expect(header).toHaveClass(/is-scrolled/)
      // Readable over whatever scrolls beneath: a mostly opaque band.
      await expect.poll(async () => (await band()).opacity).toBe(1)
      expect((await band()).alpha).toBeGreaterThanOrEqual(0.8)
    })
  }
})
