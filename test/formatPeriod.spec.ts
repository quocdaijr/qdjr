import {describe, expect, it} from 'vitest'
import {formatPeriod} from '../app/utils/formatPeriod'

describe('formatPeriod', () => {
  it('joins a range with a spaced en dash', () => {
    expect(formatPeriod('08/2022 - Nay')).toBe('08/2022 – Nay')
    expect(formatPeriod('07/2019-08/2022')).toBe('07/2019 – 08/2022')
    expect(formatPeriod('2014 — 2018')).toBe('2014 – 2018')
  })

  it('leaves a single date alone', () => {
    expect(formatPeriod('2020')).toBe('2020')
  })
})
