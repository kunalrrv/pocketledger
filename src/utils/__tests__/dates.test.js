import { describe, it, expect } from 'vitest'
import { MONTH_LABELS, monthKey, monthLabel, lastNMonthKeys, todayISO } from '../dates'

describe('monthKey', () => {
  it('pads the month to two digits', () => {
    expect(monthKey(new Date(2026, 0, 9))).toBe('2026-01')
    expect(monthKey(new Date(2026, 11, 31))).toBe('2026-12')
  })
})

describe('monthLabel', () => {
  it('drops the year for the current year', () => {
    const y = new Date().getFullYear()
    expect(monthLabel(`${y}-03`)).toBe('Mar')
  })
  it("adds an abbreviated year for other years", () => {
    const y = new Date().getFullYear() - 1
    expect(monthLabel(`${y}-03`)).toBe(`Mar '${String(y).slice(2)}`)
  })
})

describe('lastNMonthKeys', () => {
  it('returns n keys ending with the current month, oldest first', () => {
    const keys = lastNMonthKeys(6)
    expect(keys).toHaveLength(6)
    expect(keys[5]).toBe(monthKey(new Date()))
    // strictly increasing
    const sorted = [...keys].sort()
    expect(keys).toEqual(sorted)
  })
  it('spans a year boundary', () => {
    const keys = lastNMonthKeys(14)
    const years = new Set(keys.map((k) => k.slice(0, 4)))
    expect(years.size).toBe(2)
  })
})

describe('MONTH_LABELS / todayISO', () => {
  it('has twelve labels', () => {
    expect(MONTH_LABELS).toHaveLength(12)
  })
  it('todayISO is the local date in YYYY-MM-DD', () => {
    const d = new Date()
    expect(todayISO()).toBe(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    )
  })
})
