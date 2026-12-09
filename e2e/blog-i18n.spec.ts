import {expect, test} from '@playwright/test'

test.describe('bilingual blog', () => {
  test('an English post is labelled, and a machine translation links to the original', async ({page}) => {
    await page.goto('/en/blog/hello-world')
    const notice = page.locator('[data-translation-notice]')
    await expect(notice).toBeVisible()

    // Which label appears depends on whether `npm run translate:posts` has run
    // (it needs an API key); both must explain what the reader is looking at.
    if ((await notice.getAttribute('data-kind')) === 'machine') {
      await expect(notice.getByRole('link')).toHaveAttribute('href', '/blog/hello-world')
      await expect(page.locator('article[lang="en"]')).toBeAttached()
    } else {
      await expect(page.locator('article[lang="vi"]')).toBeAttached()
    }
  })

  test('the Vietnamese original carries no translation notice', async ({page}) => {
    await page.goto('/blog/hello-world')
    await expect(page.locator('article.prose')).toBeVisible()
    await expect(page.locator('[data-translation-notice]')).toHaveCount(0)
  })

  test('every post in the English list carries a translation label', async ({page}) => {
    await page.goto('/en/blog')
    const posts = page.locator('main :is(article, .post-list > li)') // cv (default) lists rows
    await expect(posts).toHaveCount(2)
    await expect(posts.locator('.translation-badge')).toHaveCount(2)
  })

  test('blog chrome is translated', async ({page}) => {
    await page.goto('/blog/search')
    await expect(page.locator('main')).toContainText('Gõ từ khóa vào ô ở trên')
    await page.goto('/en/blog/search')
    await expect(page.locator('main')).toContainText('Enter a search term above')
  })

  test('Vietnamese text on English pages carries lang="vi", and only that text', async ({page}) => {
    // Untranslated originals (no API key in CI): the title and description are
    // Vietnamese, the badge, date and "Read more" around them are English.
    await page.goto('/en/blog')
    const first = page.locator('main :is(article, .post-list > li)').first()
    await expect(first).toBeVisible()
    if (await first.locator('.translation-badge', {hasText: 'Vietnamese only'}).count()) {
      await expect(first).not.toHaveAttribute('lang', /.+/)
      await expect(first.locator('h2, .post-title')).toHaveAttribute('lang', 'vi')
    }

    await page.goto('/en/blog/hello-world')
    const notice = page.locator('[data-translation-notice]')
    await expect(notice).toBeVisible()
    if ((await notice.getAttribute('data-kind')) === 'original-only') {
      await expect(page.locator('header h1').last()).toHaveAttribute('lang', 'vi')
    }
  })
})
