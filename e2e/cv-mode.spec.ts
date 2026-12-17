import {expect, test} from '@playwright/test'
import {useMode, openCorner} from './helpers/mode'

useMode(test, 'cv')


test.describe('cv mode', () => {
  test('with no saved look the server renders cv', async ({browser}) => {
    const context = await browser.newContext()
    const html = await (await context.request.get('/en')).text()
    expect(html).toMatch(/<html[^>]*data-mode="cv"/)
    await context.close()
  })

  test('the corner light/dark switch beats the OS scheme and survives a reload', async ({page}) => {
    await page.emulateMedia({colorScheme: 'light'})
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    await openCorner(page)
    await page.locator('.corner-controls .scheme-switch label', {hasText: 'Dark'}).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark')
    await page.reload()
    await page.waitForLoadState('networkidle') // hydrated again: the next click must reach Vue
    await expect(page.locator('html')).toHaveClass(/dark/)
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe('rgb(255, 255, 255)')
    // A light choice on a dark OS stays light: the OS media query no longer applies.
    await page.emulateMedia({colorScheme: 'dark'})
    await openCorner(page)
    await page.locator('.corner-controls .scheme-switch label', {hasText: 'Light'}).click()
    await expect(page.locator('html')).toHaveAttribute('data-scheme', 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe('rgb(17, 24, 39)')
    // Auto hands it back to the (dark) OS and forgets the choice.
    await page.locator('.corner-controls .scheme-switch label', {hasText: 'Auto'}).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-scheme')
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('the corner settings fold behind one toggle at every width; outside tap and Escape close them', async ({page}) => {
    await page.goto('/en/blog')
    await page.waitForLoadState('networkidle')
    const toggle = page.locator('.corner-toggle')
    const panel = page.locator('.corner-panel')
    await expect(panel).toBeHidden()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toBeVisible()
    await expect(panel).toContainText('Look')
    await expect(panel).toContainText('Light / dark')
    await page.mouse.click(300, 300) // a tap anywhere else folds it again
    await expect(panel).toBeHidden()

    await toggle.click()
    await panel.locator('.mode-switch input').first().focus()
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(toggle).toBeFocused()
  })

  test('the corner toggle steps aside while scrolling down and returns on scroll up', async ({page}) => {
    await page.goto('/en/about')
    await page.waitForLoadState('networkidle')
    const corner = page.locator('.corner-controls')
    await expect(corner).not.toHaveClass(/is-hidden/)
    await page.mouse.wheel(0, 800)
    await expect(corner).toHaveClass(/is-hidden/)
    await expect.poll(() => corner.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
    await page.mouse.wheel(0, -200)
    await expect(corner).not.toHaveClass(/is-hidden/)
    await expect.poll(() => corner.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  })

  test('on the recruiter pages search folds to an icon link; the blog keeps the field on desktop', async ({page}, testInfo) => {
    await page.goto('/about')
    await expect(page.locator('header #site-search')).toHaveCount(0)
    await expect(page.locator('header a.header-search-link').filter({visible: true})).toHaveAttribute('href', /\/blog\/search$/)
    await page.goto('/blog')
    // Phones always fold it: the row holds the logo, the icon and the two links.
    const field = page.locator('header #site-search').filter({visible: true})
    await expect(field).toHaveCount(testInfo.project.name === 'mobile' ? 0 : 1)
  })

  test('the language switcher shows both languages and marks the current one', async ({page}) => {
    await page.goto('/en/blog')
    await openCorner(page)
    const group = page.locator('.corner-controls .lang-switcher')
    await expect(group.locator('a')).toHaveText(['VI', 'EN'])
    await expect(group.locator('[aria-current]')).toHaveText('EN')
    await expect(page.locator('header nav .lang-switch')).toHaveCount(0)
  })

  test('a saved vibe alone does not re-enable the vibes', async ({page}) => {
    await page.addInitScript(() => localStorage.setItem('vibe', 'galaxy'))
    await page.goto('/blog')
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'cv')
    await expect(page.locator('html')).not.toHaveAttribute('data-vibe', /./)
  })

  test('no three.js module is requested in cv mode', async ({page}) => {
    // The dev server serves unbundled modules (Vue's runtime alone is 800 KB),
    // so sizes prove nothing; the module path does.
    const scripts: string[] = []
    page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()))
    await page.goto('/en/about')
    await page.waitForTimeout(5000)
    // The layout still imports scenes/deviceTier (a few lines); three and the scene component must not load.
    expect(scripts.filter((u) => /\/three[/.]|VibeScene|\/scenes\/(cartoon|galaxy|terminal|trip)\//.test(u))).toEqual([])
  })

  test('renders no scene, no veil and no vibe fonts', async ({page}) => {
    await page.goto('/blog')
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'cv')
    await expect(page.locator('html')).not.toHaveAttribute('data-vibe', /./)
    await page.waitForTimeout(5000) // past SCENE_SETTLE_MS on phones
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(0)
    await expect(page.locator('.scene-veil')).toHaveCount(0)
    expect(await page.locator('link[href*="fonts.googleapis.com/css2"]').count()).toBe(0)
    expect(await page.locator('link[rel="preconnect"][href*="fonts."]').count()).toBe(0) // No-Webfont-On-Paper
    const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
    expect(font).not.toMatch(/Bricolage|JetBrains|Geist/)
  })

  test('follows the OS colour scheme: dark before hydration and after', async ({page}) => {
    await page.emulateMedia({colorScheme: 'dark'})
    await page.goto('/blog', {waitUntil: 'commit'})
    await page.locator('body').waitFor({state: 'attached'})
    const early = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(early).not.toBe('rgb(255, 255, 255)')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await page.emulateMedia({colorScheme: 'light'})
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  })

  test('a trip page still draws its road in cv mode', async ({page}) => {
    await page.goto('/trips/sg-dalat')
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, {timeout: 15_000})
  })

  test('the corner switch leaves cv mode without a reload and remembers it', async ({page}) => {
    await page.goto('/blog')
    await page.waitForLoadState('networkidle') // hydrated: the click must reach Vue
    await openCorner(page)
    await expect(page.locator('.corner-panel .vibe-switch')).toHaveCount(0) // no vibe choice outside vibes
    await page.locator('.corner-panel .mode-switch label', {hasText: 'Vibes'}).click()
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'vibes')
    await expect(page.locator('html')).toHaveAttribute('data-vibe', 'cartoon')
    // Only the current vibe's stylesheet (cartoon: Fraunces), never all three.
    await expect(page.locator('link[href*="fonts.googleapis.com/css2"]')).toHaveCount(1)
    await expect(page.locator('link[href*="fonts.googleapis.com/css2"]')).toHaveAttribute('href', /Fraunces/)
    await expect(page.locator('canvas.vibe-scene')).toHaveCount(1, {timeout: 15_000})
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'vibes')
  })

  test('/about is a one-page cv with every section, newest job first', async ({page}) => {
    await page.goto('/en/about')
    await expect(page.locator('[data-stop]')).toHaveCount(0)
    await expect(page.getByRole('heading', {level: 1, name: 'Quoc Dai Nguyen'})).toBeVisible()
    await expect(page.locator('.cv h2')).toHaveText(['Summary', 'Experience', 'Projects', 'Skills', 'Education', 'Other skills'])
    const jobs = page.locator('.cv-section').nth(1).locator('.cv-job')
    await expect(jobs.first()).toContainText('FireGroup Technology')
    await expect(jobs).toHaveCount(3)
    // Bullets come from the admin API (9 once profile:sync has run; the bundled fallback has 9 too).
    expect(await page.locator('.cv-job').first().locator('li').count()).toBeGreaterThanOrEqual(6)
    await expect(page.getByRole('button', {name: 'Print / Save as PDF'})).toBeVisible()
    await expect(page.locator('.cv')).toContainText('quocdaijr@gmail.com')
    await expect(page.locator('.cv img.cv-photo')).toHaveAttribute('src', '/profile.jpg')
    await expect(page.locator('.cv img.cv-photo')).toHaveAttribute('alt', /Quoc Dai Nguyen/)
  })

  test('/ is a short intro that points at the cv', async ({page}) => {
    await page.goto('/en')
    await expect(page.getByRole('heading', {level: 1, name: 'Quoc Dai Nguyen'})).toBeVisible()
    await expect(page.locator('.cv-intro img.cv-photo')).toHaveAttribute('src', '/profile.jpg')
    await expect(page.locator('.vibe-switch')).toHaveCount(0)
    // Words carry the action (DESIGN.md): no filled button on a profile page.
    const cvLink = page.getByRole('link', {name: 'View my CV →'})
    expect(await cvLink.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
    await cvLink.click()
    await expect(page).toHaveURL(/\/en\/about\/?$/)
  })

  test('print hides the chrome and keeps the sheet', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one project is enough')
    await page.goto('/en/about')
    await page.emulateMedia({media: 'print'})
    await expect(page.locator('.site-header')).toBeHidden()
    await expect(page.locator('.site-footer')).toBeHidden()
    await expect(page.locator('.cv')).toBeVisible()
    await expect(page.locator('.cv-head h1')).toBeVisible()
    await expect(page.locator('.cv img.cv-photo')).toBeVisible()
  })

  test('the cv prints on three A4 pages at most (it was eight)', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'page.pdf is Chromium-only; one project is enough')
    await page.goto('/en/about')
    await expect(page.locator('.cv-head h1')).toBeVisible()
    const pdf = (await page.pdf({format: 'A4'})).toString('latin1')
    const pages = pdf.match(/\/Type\s*\/Page[^s]/g) ?? []
    expect(pages.length).toBeLessThanOrEqual(3)
  })

  test('printing from a dark OS is still black ink on white paper', async ({page}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one project is enough')
    await page.goto('/en/about')
    await page.emulateMedia({colorScheme: 'dark', media: 'print'})
    const colour = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).color)
    expect(await colour('.cv')).toBe('rgb(0, 0, 0)')
    expect(await colour('.cv-period')).toBe('rgb(68, 68, 68)')
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)')
  })
})
