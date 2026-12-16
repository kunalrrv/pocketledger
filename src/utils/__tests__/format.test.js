import { describe, it, expect, beforeEach } from 'vitest'
import { setCurrency, getCurrency, currencySymbol, money, shortDate } from '../format'

beforeEach(() => setCurrency('INR'))

describe('setCurrency / getCurrency', () => {
  it('switches to a supported currency', () => {
    setCurrency('USD')
    expect(getCurrency()).toBe('USD')
  })
  it('ignores unsupported codes', () => {
    setCurrency('XXX')
    expect(getCurrency()).toBe('INR')
  })
})

describe('money', () => {
  it('formats INR with Indian digit grouping', () => {
    expect(money(242410)).toBe('₹2,42,410')
  })
  it('formats USD with western grouping', () => {
    setCurrency('USD')
    expect(money(242410)).toBe('$242,410')
  })
  it('shows no fractional paise or cents', () => {
    expect(money(99.6)).toBe('₹100')
  })
  it('handles negative savings', () => {
    expect(money(-1234)).toBe('-₹1,234')
  })
})

describe('currencySymbol', () => {
  it('returns the symbol for each supported code', () => {
    expect(currencySymbol('INR')).toBe('₹')
    expect(currencySymbol('USD')).toBe('$')
    expect(currencySymbol('EUR')).toBe('€')
    expect(currencySymbol('JPY')).toBe('¥')
  })
  it('falls back to the code when Intl cannot resolve it', () => {
    expect(currencySymbol('ZZZ')).toBe('ZZZ')
  })
})

describe('shortDate', () => {
  it('formats an ISO date as "9 Mar"', () => {
    expect(shortDate('2026-03-09')).toBe('9 Mar')
  })
})
