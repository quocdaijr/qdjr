<template>
  <article class="cv">
    <!-- The cv home's composition (cv/Intro.vue): who and how to reach me beside the photo. -->
    <header class="cv-head">
      <div class="cv-head-text">
        <h1 class="cv-name font-display">{{ content.profile.displayName }}</h1>
        <p class="cv-role">{{ content.profile.role }}</p>
        <dl class="cv-contact" :aria-label="t('cv.contact')">
          <template v-for="row in contactRows" :key="row.label">
            <dt>{{ row.label }}</dt>
            <dd>
              <a v-if="row.href" :href="row.href" class="link">{{ row.value }}</a>
              <span v-else>{{ row.value }}</span>
            </dd>
          </template>
        </dl>
        <CvPrintButton class="cv-print"/>
      </div>
      <img :src="content.profile.photo" :alt="content.profile.photoAlt" width="176" height="176" class="cv-photo">
    </header>

    <section class="cv-section">
      <h2>{{ t('cv.summary') }}</h2>
      <p>{{ content.profile.summary }}</p>
    </section>

    <section class="cv-section">
      <h2>{{ t('cv.experience') }}</h2>
      <section v-for="job in jobs" :key="job.period" class="cv-job">
        <h3>{{ job.position }}</h3>
        <p class="cv-meta"><span class="cv-org">{{ job.org }}</span><span class="cv-period">{{ formatPeriod(job.period) }}</span></p>
        <ul class="plain">
          <li v-for="line in job.achievements" :key="line">{{ line }}</li>
        </ul>
        <p class="cv-stack"><b>{{ t('about.technologies') }}:</b> {{ job.technologies }}</p>
        <p v-if="job.thirdParties" class="cv-stack"><b>{{ t('about.thirdParties') }}:</b> {{ job.thirdParties }}</p>
      </section>
    </section>

    <section class="cv-section">
      <h2>{{ t('cv.projects') }}</h2>
      <template v-for="group in projectGroups" :key="group.group">
        <h3>{{ group.group }}</h3>
        <ul class="plain cv-projects">
          <li v-for="project in group.items" :key="project.name">
            <a v-if="project.url" :href="project.url" class="link" target="_blank" rel="noopener noreferrer">{{ project.name }}</a>
            <span v-else>{{ project.name }}</span>
            <span class="cv-project-role"> – {{ project.role }}</span>
          </li>
        </ul>
      </template>
    </section>

    <section class="cv-section">
      <h2>{{ t('cv.skills') }}</h2>
      <dl class="spec">
        <template v-for="skill in content.skills" :key="skill.group">
          <dt>{{ skill.group }}</dt>
          <dd>
            <p v-if="skill.expert" class="spec-line"><span class="spec-level">{{ t('about.expert') }}</span><span>{{ skill.expert }}</span></p>
            <p v-if="skill.proficient" class="spec-line"><span class="spec-level">{{ t('about.proficient') }}</span><span>{{ skill.proficient }}</span></p>
            <p v-if="skill.note">{{ skill.note }}</p>
          </dd>
        </template>
      </dl>
    </section>

    <section class="cv-section">
      <h2>{{ t('cv.education') }}</h2>
      <section v-for="school in education" :key="school.period" class="cv-job">
        <h3>{{ school.org }}</h3>
        <p class="cv-meta"><span class="cv-org">{{ school.major }}, {{ school.degree }}</span><span class="cv-period">{{ formatPeriod(school.period) }}</span></p>
      </section>
    </section>

    <section class="cv-section">
      <h2>{{ t('cv.otherSkills') }}</h2>
      <dl class="spec">
        <template v-for="item in content.otherSkills" :key="item.label">
          <dt>{{ item.label }}</dt>
          <dd><p>{{ item.text }}</p></dd>
        </template>
      </dl>
    </section>
  </article>
</template>

<script setup lang="ts">
import {educationEntries, projectsByEmployer, workEntries} from '~/utils/cvOrder'

defineOptions({name: 'CvSheet'})

const {t} = useI18n()
const content = useProfile()

const jobs = computed(() => workEntries(content.value.timeline))
const education = computed(() => educationEntries(content.value.timeline))
const projectGroups = computed(() => projectsByEmployer(content.value.projects))
// The name and role already head the sheet; every other contact row goes on
// the contact line (phone, email, years, date of birth, address).
// A recruiter wants these on paper. The profile from qdjr-admin may not list them, so they come
// from the site's social links (Settings overrides the hrefs) unless a row already has the label.
const PROFILE_LINKS = [
  {key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/quocdaijr'},
  {key: 'github', label: 'GitHub', href: 'https://github.com/quocdaijr'}
]
const settings = useSiteSettings()
const contactRows = computed(() => {
  const {name, displayName, role} = content.value.profile
  const rows = content.value.contact.filter((row) => ![name, displayName, role].includes(row.value))
  const remote = settings.value?.social_links ?? {}
  const profiles = PROFILE_LINKS.filter((link) => !rows.some((row) => row.label === link.label)).map((link) => {
    const href = remote[link.key] ?? link.href
    return {label: link.label, value: href.replace(/^https?:\/\/(www\.)?/, ''), href}
  })
  // Links first (phone, email, profiles), then the plain facts.
  return [...rows.filter((row) => row.href), ...profiles, ...rows.filter((row) => !row.href)]
})
</script>

<style scoped>
/* The plain CV, centred like the cv home (cv/Intro.vue, 56rem): a head with
   the photo beside the name, then hairline-ruled sections whose titles sit
   in a left column on a wide screen. No motion. The .spec / .plain rows are
   shared with the journey (main.css). */
.cv {
  --cv-label-col: 10rem;
  --cv-col-gap: var(--space-lg);

  max-width: 56rem;
  margin: 0 auto;
  padding: var(--space-xl) var(--space-sm);
  color: var(--color-ink);
  font-size: var(--text-base);
  line-height: 1.6;
}

.cv-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  gap: var(--space-lg);
  margin-bottom: var(--space-xl);
  text-align: center;
}

.cv-head-text {
  display: grid;
  gap: var(--space-xs);
  justify-items: center;
  min-width: 0;
}

.cv-photo {
  order: -1;
  width: 8rem;
  height: 8rem;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 var(--space-3xs) var(--color-paper), 0 0 0 calc(var(--space-3xs) + 1px) var(--color-rule);
}

.cv-name {
  margin: 0;
  font-size: var(--step-2xl);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: break-word;
  min-width: 0;
}

.cv-role {
  margin: 0;
  font-size: var(--step-md);
  color: var(--color-muted);
}

/* Label | value rows, aligned: one fact per line. */
.cv-contact {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: var(--space-3xs) var(--cv-col-gap);
  margin: var(--space-2xs) 0 0;
  font-size: var(--text-sm);
  text-align: start;
}

.cv-contact dt {
  color: var(--color-muted);
}

.cv-contact dd {
  margin: 0;
  overflow-wrap: break-word;
  min-width: 0;
}

/* The print action: a small outlined pill, secondary to the sheet. */
.cv-print {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  margin-top: var(--space-2xs);
  padding: 0 var(--space-sm);
  font-size: var(--text-sm);
  border: var(--rule-hair) solid var(--color-ink);
  border-radius: var(--radius-pill);
  color: var(--color-ink);
  font-weight: 500;
  text-decoration: none;
  transition: background-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}

.cv-print:hover {
  background: color-mix(in oklch, var(--color-ink) 8%, transparent);
}

.cv-print:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.cv-print:active {
  transform: translateY(1px);
}

.cv-section {
  padding: var(--space-lg) 0;
  border-top: var(--rule-hair) solid var(--color-rule);
}

.cv-section h2 {
  margin: 0 0 var(--space-sm);
  font-size: var(--step-lg);
  font-weight: 700;
  line-height: 1.2;
  color: var(--color-ink);
}

.cv-section h3 {
  margin: 0;
  font-size: var(--step-md);
  font-weight: 700;
  line-height: 1.3;
}

.cv-projects + h3 {
  margin-top: var(--space-md);
}

.cv-section p {
  margin: 0 0 var(--space-2xs);
}

.cv-job + .cv-job {
  margin-top: var(--space-md);
}

/* Employer (or school) left, dates right. */
.cv-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 var(--space-sm);
}

.cv-org {
  font-weight: 600;
}

.cv-period {
  font-size: var(--text-sm);
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
}

.cv-stack {
  font-size: var(--text-sm);
  color: var(--color-muted);
}

.cv-job .plain {
  margin-bottom: var(--space-2xs);
}

.cv-project-role {
  color: var(--color-muted);
}

@media (width >= 48rem) {
  .cv-head {
    grid-template-columns: minmax(0, 1fr) auto;
    place-items: center start;
    gap: var(--space-xl);
    text-align: start;
  }

  .cv-head-text {
    justify-items: start;
    width: 100%;
  }

  /* Contact values start on the same line as every section's body below. */
  .cv-contact {
    grid-template-columns: var(--cv-label-col) minmax(0, 1fr);
  }

  .cv-photo {
    order: 0;
    width: 11rem;
    height: 11rem;
  }

  /* Section titles in a left column, the section's body beside them. */
  .cv-section {
    display: grid;
    grid-template-columns: var(--cv-label-col) minmax(0, 1fr);
    gap: 0 var(--cv-col-gap);
  }

  .cv-section > h2 {
    grid-row: 1 / span 99;
  }

  .cv-section > :not(h2) {
    grid-column: 2;
  }
}
</style>
