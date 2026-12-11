import {expect, test} from '@playwright/test'
import {enableVibes, openCorner} from './helpers/mode'
import {HAS_SCENE_HOOK, NO_SCENE_HOOK} from './helpers/site'

// The /trips showcase: a list of trips, and a trip page whose itinerary
// follows the vehicle the scene drives on its own.
const hasVehicle = (page: import('@playwright/test').Page, kind: string) =>
  page.evaluate((name) => !!(window as unknown as {__qdjrScene?: {screenPointOf(n: string): unknown}}).__qdjrScene?.screenPointOf(name), `vehicle-${kind}`)

test('lists every trip and opens one', async ({page}) => {
  await page.goto('/trips')
  await expect(page.getByRole('heading', {level: 1, name: 'Hành trình'})).toBeVisible()
  await expect(page.locator('.trip-row')).toHaveCount(3)
  await page.getByRole('link', {name: 'Đi thử →'}).first().click()
  await expect(page).toHaveURL(/\/trips\/sg-dalat\/?$/)
  await expect(page.getByRole('heading', {level: 1, name: 'Sài Gòn → Đà Lạt'})).toBeVisible()
})

test('a trip page shows its itinerary, the credits and the place the vehicle is at', async ({page}) => {
  test.setTimeout(120_000) // the scene still has to download and compile
  // Reduced motion: a picked place is reached on the next drawn frame. The autoplay loop is timed in
  // scene seconds capped at 0.1 s per frame, so at the few frames a second of software WebGL its
  // ~12 s first leg took minutes of wall time; its timing is unit-tested (test/tripTimeline.spec.ts).
  await page.emulateMedia({reducedMotion: 'reduce'})
  await page.goto('/en/trips/sg-phanthiet')
  const itinerary = page.locator('.itinerary')
  await expect(itinerary.locator('.it-stop')).toHaveText(['Saigon', 'Phan Thiet'])
  await expect(page.getByRole('radio', {name: 'motorbike'})).toBeChecked()
  await expect(page.getByRole('link', {name: 'OpenStreetMap'})).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright')
  await expect(page.getByRole('link', {name: 'Valhalla'})).toBeVisible()
  // The vehicle starts at Saigon; picking the next place moves it, and the itinerary follows.
  const current = itinerary.locator('[aria-current="step"]')
  await expect(current).toHaveText('Saigon')
  await page.waitForLoadState('networkidle') // hydrated: the click must reach Vue
  const next = itinerary.locator('.it-go').nth(1)
  const nextName = (await next.textContent())!.trim()
  await next.click()
  // The itinerary follows the scene's report, which comes once the scene has loaded and drawn.
  await expect(current).toHaveText(nextName, {timeout: 100_000})
})

test('picking another vehicle changes the road and the scene', async ({page}, testInfo) => {
  test.skip(!HAS_SCENE_HOOK, NO_SCENE_HOOK)
  test.skip(testInfo.project.name !== 'desktop', 'scene hook checks on one project are enough')
  await page.goto('/en/trips/sg-phanthiet')
  await expect(page.getByText('Motorbikes may not use expressways')).toBeVisible()
  await expect.poll(() => hasVehicle(page, 'motorbike')).toBe(true)
  const motorbikeMeta = await page.locator('.trip-meta').textContent()
  await page.getByRole('radio', {name: 'car'}).check()
  await expect(page.getByText('Motorbikes may not use expressways')).toBeHidden()
  await expect(page.locator('.trip-meta')).not.toHaveText(motorbikeMeta!)
  await expect.poll(() => hasVehicle(page, 'car')).toBe(true)
})

test('an unknown trip is a 404', async ({page}) => {
  await page.goto('/trips/nowhere')
  await expect(page.getByText('Không tìm thấy trang bạn cần.')).toBeVisible()
})

test('switching language on a trip page keeps the trip scene', async ({page}, testInfo) => {
  test.skip(!HAS_SCENE_HOOK, NO_SCENE_HOOK)
  test.skip(testInfo.project.name !== 'desktop', 'the switch sits in the desktop header')
  await page.goto('/trips/sg-dalat')
  await expect.poll(() => hasVehicle(page, 'coach')).toBe(true)
  // The language switch lives in the corner settings panel.
  await openCorner(page)
  await page.locator('.corner-panel .lang-switcher').getByRole('link', {name: 'EN'}).click()
  await expect(page).toHaveURL(/\/en\/trips\/sg-dalat\/?$/)
  await expect(page.locator('.it-stop').first()).toHaveText('Saigon')
  await expect.poll(() => hasVehicle(page, 'coach')).toBe(true)
})

test('picking a place drives the vehicle there and parks it until told to drive on', async ({page}) => {
  test.setTimeout(120_000)
  await page.goto('/en/trips/sg-phanthiet')
  await page.waitForLoadState('networkidle') // hydrated: the click must reach Vue
  const itinerary = page.locator('.itinerary')
  // The trip's own status line; the layout's "Loading the 3D scene…" is a status too.
  const status = page.locator('.trip-status')
  await itinerary.getByRole('button', {name: 'Drive to Phan Thiet'}).click()
  await expect(status).toContainText('Phan Thiet')
  await expect(status).toContainText('Stopped at Phan Thiet', {timeout: 90_000}) // software WebGL under load renders a few frames a second
  await expect(itinerary.locator('[aria-current="step"]')).toHaveText('Phan Thiet')
  await page.getByRole('button', {name: 'Drive on →'}).click()
  await expect(status).toHaveCount(0)
})

test("switching to the driver's seat keeps the scene and is a radio", async ({page}, testInfo) => {
  test.skip(!HAS_SCENE_HOOK, NO_SCENE_HOOK)
  test.skip(testInfo.project.name !== 'desktop', 'scene hook checks on one project are enough')
  await page.goto('/en/trips/sg-dalat')
  await page.getByRole('radio', {name: "Driver's seat"}).check()
  await expect(page.getByRole('radio', {name: "Driver's seat"})).toBeChecked()
  // In the driver's seat the vehicle model is hidden, so the hook no longer finds it on screen.
  await expect.poll(() => page.evaluate(() => (window as unknown as {__qdjrScene?: {cameraPosition(): number[] | null}}).__qdjrScene?.cameraPosition()?.[1] ?? 99)).toBeLessThan(12)
})

test('leaving a trip page for the home page brings back the vibe scene', async ({page}, testInfo) => {
  test.skip(!HAS_SCENE_HOOK, NO_SCENE_HOOK)
  await enableVibes(page)
  test.skip(testInfo.project.name !== 'desktop', 'scene hook checks on one project are enough')
  await page.goto('/trips/sg-dalat')
  await expect.poll(() => hasVehicle(page, 'coach')).toBe(true)
  await page.locator('header a[href="/"]').first().click()
  await expect(page).toHaveURL(/\/$/)
  await expect.poll(() => hasVehicle(page, 'coach')).toBe(false)
})
