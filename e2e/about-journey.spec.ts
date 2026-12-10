import {expect, test} from '@playwright/test'
import {openCorner, useVibes} from './helpers/mode'

useVibes(test)

// Hello · What I do · 4 career stages · Projects (one stop, with a picker) · Say hello
const STOP_COUNT = 8
const PROJECTS_STOP = 6
const CONTACT_STOP = 7
const PROJECT_COUNT = 10

test.describe('about journey', () => {
  test('renders one stop per section, with ordered ids', async ({page}) => {
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey

    await expect(page.locator('[data-stop]')).toHaveCount(STOP_COUNT)
    for (let i = 0; i < STOP_COUNT; i++) {
      await expect(page.locator(`#stop-${i}`)).toBeAttached()
    }
    await expect(page.getByRole('heading', {level: 1, name: 'Quoc Dai Nguyen'})).toBeVisible()
    await expect(page.locator(`#stop-${PROJECTS_STOP}`).getByRole('heading', {level: 2})).toHaveText('Projects')
    await expect(page.locator(`#stop-${PROJECTS_STOP} .picker-item`)).toHaveCount(PROJECT_COUNT)
  })

  test('only the centred stop is revealed; the next one waits', async ({page}) => {
    await page.goto('/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    await page.locator(`#stop-${PROJECTS_STOP}`).waitFor()

    await page.locator(`#stop-${PROJECTS_STOP}`).scrollIntoViewIfNeeded()
    await expect(page.locator(`#stop-${PROJECTS_STOP}`)).toHaveClass(/is-active/)
    await expect(page.locator(`#stop-${CONTACT_STOP}`)).not.toHaveClass(/is-active/)

    const opacity = (id: string) => page.locator(`${id} .stop-panel`).evaluate((el) => getComputedStyle(el).opacity)
    await expect.poll(() => opacity(`#stop-${PROJECTS_STOP}`)).toBe('1')
    expect(Number(await opacity(`#stop-${CONTACT_STOP}`))).toBeLessThan(1)
  })

  test('rail tracks the centred stop on desktop', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'rail is hidden below 60rem')
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    await expect(page.locator('.rail-link')).toHaveText(['Hello', 'What I do', 'HCMUNRE', 'Applancer', 'Tuoi Tre', 'FireGroup', 'Projects', 'Say hello'])

    await page.locator('#stop-4').scrollIntoViewIfNeeded()
    await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '4')
    await expect(page.locator('.rail-link[aria-current="step"]')).toHaveText('Tuoi Tre')

    await page.locator('.rail-link', {hasText: 'Say hello'}).click()
    await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '7')

    // The rail never sits on top of a panel.
    const rail = (await page.locator('nav.rail').boundingBox())!
    const panel = (await page.locator('#stop-7 .stop-panel').boundingBox())!
    expect(rail.x + rail.width).toBeLessThanOrEqual(panel.x)
  })

  test('panels carry a section title only, no stage number', async ({page}) => {
    await page.goto('/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    await page.locator('#stop-0').waitFor()
    await expect(page.locator('.stop-stage')).toHaveCount(0)
  })

  test('journey panels are frosted glass over the scene', async ({page}) => {
    await page.goto('/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    const panel = page.locator('#stop-0 .stop-panel')
    await panel.waitFor()
    const {filter, alpha} = await panel.evaluate((el) => {
      const s = getComputedStyle(el)
      const m = s.backgroundColor.match(/[\d.]+/g)!.map(Number)
      return {filter: s.backdropFilter || (s as unknown as Record<string, string>).webkitBackdropFilter, alpha: m.length > 3 ? m[3] : 1}
    })
    expect(filter).toContain('blur')
    // The scene must show through: 50–70 % paper (DESIGN.md § Surfaces).
    expect(alpha).toBeGreaterThanOrEqual(0.5)
    expect(alpha).toBeLessThanOrEqual(0.7)
  })

  test('the journey page opts into smooth scrolling (blog routes do not)', async ({page}) => {
    await page.goto('/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    await page.locator('#stop-0').waitFor()

    const behavior = await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    expect(behavior).toBe('smooth')
  })

  test('a stop taller than the viewport still becomes active on mobile', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'mobile-only: the skills stop is more than one viewport tall')
    await page.goto('/about')
    await page.locator('#stop-1').waitFor() // SPA: stops mount after load
    await page.waitForLoadState('networkidle') // hydrated: the observer that tracks the active stop is live

    // Scroll so the viewport centre sits well inside the skills stop
    // (document-relative top, not offsetTop, which is relative to the z-10 wrapper).
    await page.evaluate(() => {
      const el = document.querySelector('#stop-1') as HTMLElement
      const top = el.getBoundingClientRect().top + window.scrollY
      window.scrollTo({top: top + window.innerHeight * 0.9, behavior: 'instant'})
    })

    await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '1')
  })

  test('the cartoon train can be driven through the whole journey without errors', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one run is enough')
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.addInitScript(() => localStorage.setItem('vibe', 'cartoon'))

    await page.goto('/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1)
    for (const stop of [3, 6, 7, 0, 5]) {
      await page.locator(`#stop-${stop}`).scrollIntoViewIfNeeded()
      await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', String(stop))
    }
    await page.locator(`#stop-${PROJECTS_STOP}`).scrollIntoViewIfNeeded()
    for (const k of [4, 9, 0]) await page.locator(`#stop-${PROJECTS_STOP} .picker-item`).nth(k).click()
    await page.waitForTimeout(3000)
    expect(errors).toEqual([])
  })

  test('the projects picker switches the detail by click and keyboard', async ({page}) => {
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle') // hydrated: the clicks must reach Vue
    const stop = page.locator(`#stop-${PROJECTS_STOP}`)
    await stop.scrollIntoViewIfNeeded()
    const items = stop.locator('.picker-item')
    const title = stop.locator('.picker-detail h3')
    await expect(items.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(title).toHaveText(/OneMobile/)

    await items.nth(2).click()
    await expect(title).toHaveText(/Transcy/)
    await expect(items.nth(2)).toHaveAttribute('aria-pressed', 'true')
    await expect(items.first()).toHaveAttribute('aria-pressed', 'false')

    await page.keyboard.press('ArrowDown')
    await expect(title).toHaveText(/Swift/)
    await expect(items.nth(3)).toBeFocused()
    await page.keyboard.press('End')
    await expect(title).toHaveText(/Tuoi Tre Internal/)
    await page.keyboard.press('ArrowDown') // wraps
    await expect(title).toHaveText(/OneMobile/)

    // Only the picked project is in the tab order.
    await expect(items.locator('xpath=self::*[@tabindex="0"]')).toHaveCount(1)
    await stop.getByRole('button', {name: 'Next project'}).click()
    await expect(title).toHaveText(/OneLoyalty/)
    await expect(stop.locator('.picker-group')).toHaveText(['FireGroup Technology', 'Tuoi Tre Newspaper'])
  })

  test('switching projects does not change the stop height', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one layout is enough')
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle') // hydrated: the clicks must reach Vue
    const stop = page.locator(`#stop-${PROJECTS_STOP}`)
    await stop.scrollIntoViewIfNeeded()
    const heights: number[] = []
    for (let k = 0; k < PROJECT_COUNT; k++) {
      await stop.locator('.picker-item').nth(k).click()
      await page.waitForTimeout(400) // out-in transition
      heights.push((await stop.locator('.stop-panel').boundingBox())!.height)
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(2)
  })

  for (const vibe of ['cartoon', 'galaxy', 'terminal']) {
    test(`the projects stop can be driven in the ${vibe} vibe without errors`, async ({page}, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'one run is enough')
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      await page.addInitScript((v) => localStorage.setItem('vibe', v), vibe)

      await page.goto('/about')
      await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
      const stop = page.locator(`#stop-${PROJECTS_STOP}`)
      await stop.scrollIntoViewIfNeeded()
      await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', String(PROJECTS_STOP))
      for (const k of [0, 4, 9]) {
        await stop.locator('.picker-item').nth(k).click()
        await page.waitForTimeout(400)
      }
      await openCorner(page) // rebuild with a project picked
      await page.locator('.corner-panel label.vibe-switch-option').filter({hasNotText: new RegExp(vibe, 'i')}).first().click()
      await page.waitForTimeout(1500)
      expect(errors).toEqual([])
    })
  }

  // In JetBrains Mono "● Proficient" is wider than a fixed 6.5rem column and
  // ran into its value ("ProficientNode.js").
  for (const vibe of ['cartoon', 'galaxy', 'terminal']) {
    test(`skill levels never overlap their values — ${vibe}`, async ({page}) => {
      await page.addInitScript((v) => localStorage.setItem('vibe', v), vibe)
      await page.goto('/en/about')
      await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
      await page.locator('.spec-line').first().waitFor({state: 'attached'})
      await page.evaluate(() => document.fonts.ready)
      // The level label must fit its own column, not spill towards the value.
      const overlaps = await page.locator('.spec-level').evaluateAll((levels) => levels
        .filter((el) => el.scrollWidth > el.clientWidth)
        .map((el) => (el as HTMLElement).innerText))
      expect(overlaps).toEqual([])
    })
  }

  test('a long stop keeps its title under the header while it scrolls', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one viewport is enough')
    await page.setViewportSize({width: 1280, height: 700})
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle')
    const panel = page.locator('#stop-1 .stop-panel')
    const box = (await panel.boundingBox())!
    expect(box.height).toBeGreaterThan(700) // the case this guards: a stop taller than the screen
    // Scroll so the middle of the panel is on screen: its top is far above the header.
    await page.evaluate(({y, h}) => window.scrollTo(0, y + window.scrollY + h / 2 - 350), {y: box.y, h: box.height})
    await page.waitForTimeout(300)
    const headerBottom = (await page.locator('.site-header').boundingBox())!
    const title = (await page.locator('#stop-1-title').boundingBox())!
    expect(title.y).toBeGreaterThanOrEqual(headerBottom.y + headerBottom.height - 1)
    expect(title.y).toBeLessThan(headerBottom.y + headerBottom.height + 40)
  })

  test('the rail reads on one backing, its labels at the small text size', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the rail is desktop-only')
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    const list = page.locator('.rail-list')
    await expect(list).toBeVisible()
    expect(await list.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
    expect(await page.locator('.rail-label').first().evaluate((el) => getComputedStyle(el).fontSize)).toBe('14px')
  })
})

test.describe('about journey without JavaScript', () => {
  test.use({javaScriptEnabled: false})

  test('every stop is readable before (or without) the script that reveals them', async ({page}) => {
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle') // hydrated: scrolling and clicks must reach the live journey
    for (const id of ['#stop-1', `#stop-${CONTACT_STOP}`]) {
      const panel = page.locator(`${id} .stop-panel`)
      expect(await panel.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
      expect(await panel.locator('> *').last().evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
    }
  })
})

