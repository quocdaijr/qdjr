import {describe, expect, test} from 'vitest'
import {PROFILE_CONTENT, type ProfileContent} from '~/data/profile'

const {vi, en} = PROFILE_CONTENT

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

describe('profile content', () => {
  test('both languages have the same number of entries in every section', () => {
    expect(vi.skills.length).toBe(en.skills.length)
    expect(vi.otherSkills.length).toBe(en.otherSkills.length)
    expect(vi.timeline.length).toBe(en.timeline.length)
    expect(vi.projects.length).toBe(en.projects.length)
    expect(vi.contact.length).toBe(en.contact.length)
    vi.timeline.forEach((entry, i) => expect(entry.achievements.length).toBe(en.timeline[i].achievements.length))
  })

  test('language-independent fields are identical', () => {
    expect(vi.timeline.map((e) => [e.period.slice(0, 7), e.kind])).toEqual(en.timeline.map((e) => [e.period.slice(0, 7), e.kind]))
    expect(vi.projects.map((p) => [p.image, p.url ?? null])).toEqual(en.projects.map((p) => [p.image, p.url ?? null]))
    expect(vi.contact.map((c) => c.href ?? null)).toEqual(en.contact.map((c) => c.href ?? null))
    expect(vi.profile.photo).toBe(en.profile.photo)
    // The quote is a citation: kept in its own words, never translated.
    expect(vi.quote).toEqual(en.quote)
  })

  test('no section holds an empty string', () => {
    for (const content of [vi, en]) {
      expect(strings(content).filter((s) => !s.trim())).toEqual([])
    }
  })

  test('job titles, project names and technical terms stay in English', () => {
    expect(vi.profile.role).toBe(en.profile.role)
    expect(vi.timeline.map((e) => e.position ?? null)).toEqual(en.timeline.map((e) => e.position ?? null))
    expect(vi.timeline.map((e) => [e.technologies ?? null, e.thirdParties ?? null])).toEqual(en.timeline.map((e) => [e.technologies ?? null, e.thirdParties ?? null]))
    expect(vi.skills).toEqual(en.skills)
    expect(vi.projects.map((p) => p.name)).toEqual(en.projects.map((p) => p.name))
    // "Backend Software Engineer - <what I did>": the title before the dash is not translated.
    expect(vi.projects.map((p) => p.role.split(' - ')[0])).toEqual(en.projects.map((p) => p.role.split(' - ')[0]))
    expect(vi.contact.some((row) => row.value === en.profile.role)).toBe(true)
  })

  test('projects are grouped by employer the same way in both languages', () => {
    const runs = (c: ProfileContent) => c.projects.map((p, i, all) => (i === 0 || p.group !== all[i - 1].group ? 'new' : 'same'))
    expect(runs(vi)).toEqual(runs(en))
    expect(new Set(en.projects.map((p) => p.group)).size).toBe(2)
    for (const content of [vi, en]) {
      // Group names are the employers' timeline names, in that language.
      expect(content.projects.every((p) => content.timeline.some((t) => t.org === p.group))).toBe(true)
    }
  })

  test('every career stage has a short rail name', () => {
    for (const content of [vi, en]) {
      for (const entry of content.timeline) {
        expect(entry.short.trim().length).toBeGreaterThan(0)
        expect(entry.short.length).toBeLessThanOrEqual(12)
      }
    }
    // Names, not prose: only the Vietnamese diacritics may differ.
    const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace('Đ', 'D').replace('đ', 'd')
    expect(vi.timeline.map((e) => plain(e.short))).toEqual(en.timeline.map((e) => e.short))
  })

  test('the CV merge (2026-11) is present in both languages', () => {
    for (const content of [vi, en]) {
      const firegroup = content.timeline.find((e) => e.short === 'FireGroup')!
      expect(firegroup.achievements).toHaveLength(9)
      expect(firegroup.technologies).toContain('LangGraph')
      expect(content.skills[0].proficient).toContain('Python (FastAPI, Flask)')
      expect(content.profile.summary.startsWith('Senior Backend Software Engineer')).toBe(true)
    }
    expect(en.timeline[3].achievements).toContain('Researched AI Agent workflows using LangGraph for future product development')
  })

  // The 2026-07 TopCV CV is the source: wherever it says something, the English copy says it in its words.
  test('the English copy follows the CV word for word', () => {
    expect(en.profile.summary).toBe(
      'Senior Backend Software Engineer with 6+ years of experience designing and operating high-performance backend systems across media and e-commerce platforms. Strong background in backend architecture, performance optimization, and production system ownership.'
    )
    const bullets = (short: string) => en.timeline.find((e) => e.short === short)!.achievements
    expect(bullets('Applancer')).toEqual([
      'Maintained and enhanced backend components for production web platforms',
      'Developed features and participated in deployment workflows for high-traffic websites running on Linux-based and containerized environments'
    ])
    expect(bullets('Tuoi Tre')).toEqual([
      'Maintained and evolved backend systems for high-traffic news platforms operating in production environments',
      'Designed database schemas and developed backend APIs and internal tools for content and editorial workflows',
      'Built reusable backend components and automation tools for data synchronization, transformation, and aggregation',
      'Implemented and operated production deployments, service configurations, monitoring, and logging to ensure system reliability',
      'Researched and implemented a Single Sign-On (SSO) authentication solution across multiple platforms'
    ])
    expect(bullets('FireGroup')).toEqual([
      'Designed and developed scalable backend services and background processing systems for Shopify-based applications, focusing on performance, reliability, and maintainability',
      'Architected database schemas and core backend components, collaborating with PMs on technical planning and solution design',
      'Owned and maintained Shopify application backends, ensuring system stability, scalability, and continuous service delivery',
      'Refactored backend components and resolved performance bottlenecks across application and database layers',
      'Built third-party integrations and internal service connections to extend product capabilities',
      'Collaborated with DevOps teams to configure Kubernetes deployments and integrate monitoring and observability for backend services',
      'Researched AI Agent workflows using LangGraph for future product development',
      'Leveraged AI-assisted development tools to improve code quality, debugging efficiency, and development productivity',
      'Supported junior engineers through code reviews and technical guidance on backend architecture and best practices'
    ])
    expect(en.skills.map((s) => s.group)).toEqual([
      'Programming Languages',
      'Database & Storage',
      'Messaging & Event Processing',
      'DevOps & Infrastructure',
      'Third-party Integrations'
    ])
    expect(en.contact.find((c) => c.label === 'Address')!.value).toBe('Binh Dinh Province, Vietnam')
  })
})
