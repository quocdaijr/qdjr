import {expect, test, type Page} from '@playwright/test'

// The blog list and post read like the rest of the site, and an API failure
// says so. The dev server's own (SSR) fetches cannot be intercepted, so each
// test lands on /about and reaches the blog by a client-side click: the
// browser then asks the API, and page.route answers.

const post = (slug: string, title: string, published: string) => ({
  id: slug,
  slug,
  title,
  excerpt: `${title} excerpt`,
  content: `## Section\n\nBody of ${title}.`,
  published_at: published,
  thumbnail: null,
  location: null,
  category: {id: 'c', slug: 'meta', name: 'Meta'},
  tags: [{id: 't', slug: 'nuxt', name: 'Nuxt'}],
  created_at: published,
  updated_at: published
})

const POSTS = [post('newer-post', 'Newer post', '2026-11-02T02:00:00Z'), post('older-post', 'Older post', '2026-10-01T02:00:00Z')]
const envelope = (data: unknown) => ({data, meta: {page: 1, perPage: 100, total: 2}, error: null})

async function mockPosts(page: Page, {fail}: {fail?: boolean} = {}) {
  await page.route(/\/v1\/posts(\?|$)/, (route) =>
    fail ? route.fulfill({status: 500, json: {data: null, error: {code: 'x', message: 'down'}}}) : route.fulfill({json: envelope(POSTS)})
  )
  await page.route(/\/v1\/posts\/[^/?]+/, (route) => {
    const slug = new URL(route.request().url()).pathname.split('/').pop()
    route.fulfill({json: envelope(POSTS.find((p) => p.slug === slug) ?? null)})
  })
}

async function openBlogFromAbout(page: Page) {
  await page.goto('/about')
  await page.waitForLoadState('networkidle') // hydrated: the click must route client-side
  await page.locator('.site-nav a[href$="/blog"]').filter({visible: true}).click()
  await expect(page).toHaveURL(/\/blog$/)
}

test.skip(({isMobile}) => isMobile, 'reaches the blog through the inline (desktop) nav')

test('a failing API says the posts could not load, not that there are none', async ({page}) => {
  await mockPosts(page, {fail: true})
  await openBlogFromAbout(page)
  await expect(page.getByRole('status')).toContainText('Không tải được bài viết')
  await expect(page.locator('main')).not.toContainText('Chưa có bài nào')
})

test('cv lists posts plainly: date, title link, one line; no stripe, pill or "read more"', async ({page}) => {
  await mockPosts(page)
  await openBlogFromAbout(page)
  const rows = page.locator('.post-list > li')
  await expect(rows).toHaveCount(2)
  await expect(rows.first().locator('a.link.post-title')).toHaveText('Newer post')
  await expect(page.locator('main .border-l-4')).toHaveCount(0)
  await expect(page.locator('main')).not.toContainText('Đọc tiếp')
  // The page title stays under the cv name in size, on the left.
  const h1 = await page.locator('main h1').evaluate((el) => ({size: parseFloat(getComputedStyle(el).fontSize), align: getComputedStyle(el.parentElement!).textAlign}))
  expect(h1.size).toBeLessThan(39)
  expect(h1.align).toBe('left')
})

test('a post ends with the way back and on to its neighbour; tags are text links', async ({page}) => {
  await mockPosts(page)
  await openBlogFromAbout(page)
  await page.locator('.post-list a', {hasText: 'Newer post'}).click()
  await expect(page.locator('main h1')).toHaveText('Newer post')
  await expect(page.locator('.post-tags a.link')).toHaveText('#nuxt')
  await expect(page.locator('.post-nav a', {hasText: '← Blog'})).toBeVisible()
  await expect(page.locator('.post-nav-older')).toHaveAttribute('href', /older-post$/)
  await expect(page.locator('.post-nav-newer')).toHaveCount(0)
  const meta = page.locator('.post-meta')
  expect(await meta.evaluate((el) => getComputedStyle(el).fontWeight)).toBe('400')
})
