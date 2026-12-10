import {expect, test} from '@playwright/test'
import {openCorner, useVibes} from './helpers/mode'

useVibes(test)

const HTML = 'html'
// The radio itself is sr-only; users (and Playwright) click its visible label.
const SEGMENTED_OPTION = (label: string) => `label.vibe-switch-option:has-text("${label}")`
// The scene mounts once the page has settled after load (4 s on phones, whenIdle + SCENE_SETTLE_MS).
const SCENE_WAIT = {timeout: 15_000}

test.describe('vibe switcher', () => {
  test('in vibes mode the default vibe is cartoon and the corner panel picks each vibe by name without console errors', async ({page}) => {
    const errors: string[] = []
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/blog')
    await page.waitForLoadState('networkidle') // hydrated: the clicks must reach Vue
    await expect(page.locator(HTML)).toHaveAttribute('data-vibe', 'cartoon')
    await expect(page.locator('header .vibe-switch')).toHaveCount(0) // no second home for the setting

    await openCorner(page)
    const panel = page.locator('.corner-panel')
    for (const [label, vibe] of [['Galaxy', 'galaxy'], ['Terminal', 'terminal'], ['Cartoon', 'cartoon']]) {
      await panel.locator(SEGMENTED_OPTION(label)).click()
      await expect(page.locator(HTML)).toHaveAttribute('data-vibe', vibe)
    }

    expect(errors).toEqual([])
  })

  test('the default cartoon vibe has its body font from the first paint; a picked vibe persists across reloads', async ({page}) => {
    await page.goto('/blog')
    await expect(page.locator(HTML)).toHaveAttribute('data-vibe', 'cartoon')
    const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
    expect(font).toContain('Bricolage Grotesque')

    await page.waitForLoadState('networkidle')
    await openCorner(page)
    await page.locator('.corner-panel').locator(SEGMENTED_OPTION('Galaxy')).click()
    await expect(page.locator(HTML)).toHaveAttribute('data-vibe', 'galaxy')
    await page.reload()
    await expect(page.locator(HTML)).toHaveAttribute('data-vibe', 'galaxy')
  })

  test('the page shell already carries the cartoon vibe before any script runs', async ({request}) => {
    const html = await (await request.get('/', {headers: {cookie: 'mode=vibes'}})).text()
    expect(html).toMatch(/<html[^>]*data-mode="vibes"/)
    expect(html).toMatch(/<html[^>]*data-vibe="cartoon"/)
  })

  test('without the cookie the page shell is the cv look, with no vibe at all', async ({request}) => {
    const html = await (await request.get('/')).text()
    expect(html).toMatch(/<html[^>]*data-mode="cv"/)
    expect(html).not.toMatch(/<html[^>]*data-vibe=/) // inlined CSS mentions data-vibe in a production build
  })

  test('the phone header holds pages only; the vibe lives in the corner panel', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'the phone header row exists only below md')

    await page.goto('/blog')
    await expect(page.locator('.header-row-mobile .site-nav-link')).toHaveCount(2)
    await expect(page.locator('header .vibe-switch')).toHaveCount(0)
  })

  test('the home picker and the corner panel are separate radio groups that agree', async ({page}) => {
    await page.goto('/en')
    await page.waitForLoadState('networkidle')
    await openCorner(page)
    await page.locator('.corner-panel').locator(SEGMENTED_OPTION('Galaxy')).click()
    await expect(page.locator('.hero input[value="galaxy"]')).toBeChecked()
    await expect(page.locator('.corner-panel input[value="galaxy"]')).toBeChecked()
  })

  test('hero control switches the vibe and the heading renders before any canvas', async ({page}) => {
    await page.goto('/en')

    await expect(page.getByRole('heading', {level: 1, name: 'Quoc Dai Nguyen'})).toBeVisible()
    // The corner panel holds a second segmented control; scope to the hero.
    await page.locator('.hero').locator(SEGMENTED_OPTION('Cartoon')).click()

    await expect(page.locator(HTML)).toHaveAttribute('data-vibe', 'cartoon')
  })

  test('scene canvas exists on every page, behind a veil where the page has no panels', async ({page}) => {
    await page.goto('/en')
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)

    await page.getByRole('link', {name: 'About me →'}).click()
    await expect(page).toHaveURL(/\/about\/?$/)
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)

    await expect(page.locator('.scene-veil')).toHaveCount(0)

    await page.goto('/en/blog')
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)
    await expect(page.locator('.scene-veil')).toHaveCount(1)

    await page.goto('/en/trips')
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)
  })

  test('rapid vibe switching with a live renderer, then leaving the page, logs no errors', async ({page}) => {
    const errors: string[] = []
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/en')
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)

    // Dispose-then-build runs synchronously on every click; no waits between.
    const hero = page.locator('.hero')
    for (const label of ['Cartoon', 'Galaxy', 'Terminal', 'Galaxy', 'Cartoon', 'Terminal']) {
      await hero.locator(SEGMENTED_OPTION(label)).click()
    }
    await expect(page.locator(HTML)).toHaveAttribute('data-vibe', 'terminal')
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)

    // Leave for a page with its own scene (a trip): the vibe scene is disposed and replaced without touching a disposed scene.
    await page.goto('/en/trips')
    await page.getByRole('link', {name: 'Ride along →'}).first().click()
    await expect(page.locator('.trip-panel')).toBeVisible()
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, SCENE_WAIT)

    expect(errors).toEqual([])
  })
})

// Each vibe dresses its links differently (DESIGN.md › vibes): the current
// nav item and the .link voice share the vibe's underline.
for (const [vibe, style] of [['cartoon', 'wavy'], ['galaxy', 'dotted'], ['terminal', 'solid']] as const) {
  test(`the ${vibe} vibe underlines the current page ${style}`, async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the header nav is desktop-only')
    await page.addInitScript((v) => localStorage.setItem('vibe', v), vibe)
    await page.goto('/blog')
    await page.waitForLoadState('networkidle') // hydrated: the saved vibe has replaced the server's default
    const current = page.locator('.site-nav > .site-nav-link.router-link-active').filter({visible: true})
    await expect(current).toBeVisible()
    expect(await current.evaluate((el) => getComputedStyle(el).textDecorationStyle)).toBe(style)
  })
}
