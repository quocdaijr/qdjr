import {expect, test, type Page} from '@playwright/test'
import {useVibes} from './helpers/mode'
import {HAS_SCENE_HOOK, NO_SCENE_HOOK} from './helpers/site'
import {PAGE_UI} from '../app/scenes/picking'

useVibes(test)

// Clicking 3D scene objects (desktop, every vibe). Object positions come from
// the dev-only window.__qdjrScene hook; a candidate is used only if it is on
// screen and not under page UI, which must keep its own clicks.
const NAMES = {
  cartoon: {stop: (i: number) => `station-${i}`, project: (k: number) => `billboard-${k}`},
  galaxy: {stop: (i: number) => `galaxy-anchor-${i}`, project: (k: number) => `orbiter-${k}`},
  terminal: {stop: (i: number) => `arch-anchor-${i}`, project: (k: number) => `pod-${k}`}
} as const

interface Hook {
  screenPointOf(n: string): {x: number; y: number; behind: boolean} | null
  actionAt(x: number, y: number): {type: string; stop?: number; project?: number} | null
}

/**
 * A point on one of the named objects that is free of page UI and that the scene resolves to an
 * action of `type` other than `skip` (what is already selected). The value comes from that hit,
 * not from the name: an object can sit behind another one, and the click picks the front one.
 */
async function clickablePoint(page: Page, names: string[], type: 'stop' | 'project', skip: number[] = [], click = false) {
  return page.evaluate(({list, kind, skipped, pageUi, andClick}) => {
    const hook = (window as unknown as {__qdjrScene: Hook}).__qdjrScene
    for (const name of list) {
      const p = hook.screenPointOf(name)
      if (!p || p.behind || p.x < 8 || p.y < 8 || p.x > innerWidth - 8 || p.y > innerHeight - 8) continue
      // Objects are probed at their origin and a little above it (billboards stand on posts).
      for (const dy of [0, -12, -24, -36]) {
        // The app's own page-UI rule, at the point that will be clicked: page UI keeps its clicks.
        if (document.elementFromPoint(p.x, p.y + dy)?.closest(pageUi)) continue
        const a = hook.actionAt(p.x, p.y + dy)
        const value = a?.stop ?? a?.project
        if (a?.type !== kind || value === undefined || skipped.includes(value)) continue
        // Clicked in the same task as the probe: no frame runs in between, so an orbiting object is
        // still where the probe found it (a mouse click lands frames later, under load far off).
        if (andClick) document.elementFromPoint(p.x, p.y + dy)?.dispatchEvent(new MouseEvent('click', {clientX: p.x, clientY: p.y + dy, button: 0, bubbles: true}))
        return {value, x: p.x, y: p.y + dy}
      }
    }
    return null
  }, {list: names, kind: type, skipped: skip, pageUi: PAGE_UI, andClick: click})
}

test.describe('scene clicks', () => {
  // At 1280 × 800 the Projects panel covers galaxy's orbiters most of the time; at 1440 × 900 one is
  // nearly always free to click.
  test.use({viewport: {width: 1440, height: 900}})

  for (const [vibe, names] of Object.entries(NAMES)) {
    test(`clicking the ${vibe} scene goes to a section and picks a project`, async ({page}, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'pointer + desktop layout')
      test.skip(!HAS_SCENE_HOOK, NO_SCENE_HOOK)
      test.setTimeout(60_000)
      await page.addInitScript((v) => localStorage.setItem('vibe', v), vibe)
      await page.goto('/about')
      await page.locator('#stop-2').scrollIntoViewIfNeeded()
      await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '2')
      await page.waitForTimeout(3000)

      const s = await clickablePoint(page, [3, 1, 4, 0, 5, 7, 6].map(names.stop), 'stop', [2], true)
      expect(s, 'a section object on screen').not.toBeNull()
      await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', String(s!.value))

      await page.locator('#stop-6').scrollIntoViewIfNeeded()
      await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '6')
      await page.waitForTimeout(3000)
      // The camera may still be settling: probe and click again until a pick lands.
      const candidates = [4, 5, 3, 6, 2, 7, 1, 8, 9].map(names.project)
      await expect(async () => {
        const p = await clickablePoint(page, candidates, 'project', [0], true)
        expect(p, 'a project object on screen').not.toBeNull()
        await expect(page.locator('#stop-6 .picker-item').nth(p!.value)).toHaveAttribute('aria-pressed', 'true', {timeout: 1500})
      }).toPass({timeout: 15_000})
    })
  }
})

test('clicking a panel never triggers the scene behind it', async ({page}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one run is enough')
  await page.goto('/about')
  // The scene mounts after load; let it settle first so the page stops shifting under the click.
  await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, {timeout: 15_000})
  await page.locator('#stop-6').scrollIntoViewIfNeeded()
  await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '6')
  // Clicked where it is drawn: locator.click() first scrolls the element into view, and this sticky
  // title's own spot is the top of a tall panel, so that scroll took the page back up to stop 5.
  const title = (await page.locator('#stop-6 .stop-title').boundingBox())!
  await page.mouse.click(title.x + title.width / 2, title.y + title.height / 2)
  await page.waitForTimeout(800)
  await expect(page.locator('.journey')).toHaveAttribute('data-active-stop', '6')
})

test('hovering a scene object shows its name', async ({page}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'pointer only')
  test.skip(!HAS_SCENE_HOOK, NO_SCENE_HOOK)
  await page.addInitScript(() => localStorage.setItem('vibe', 'galaxy'))
  await page.goto('/en/about')
  await page.locator('#stop-2').scrollIntoViewIfNeeded()
  await page.waitForTimeout(3000)
  const s = await clickablePoint(page, [2, 1, 3].map((i) => `galaxy-anchor-${i}`), 'stop')
  expect(s).not.toBeNull()
  await page.mouse.move(s!.x, s!.y)
  await expect(page.locator('.scene-tip')).toBeVisible()
})
