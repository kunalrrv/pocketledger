import { MONTH_LABELS } from './dates'
import { CURRENCIES } from './currencies'

// Active display currency, set by the app at startup and when the
// user changes it in settings.
let activeCurrency = (() => {
  try {
    return localStorage.getItem('pocketledger.currency') || 'INR'
  } catch {
    return 'INR'
  }
})()

const localeFor = (code) => (code === 'INR' ? 'en-IN' : 'en-US')

export function setCurrency(code) {
  if (CURRENCIES.some((c) => c.code === code)) activeCurrency = code
}

export function getCurrency() {
  return activeCurrency
}

export function currencySymbol(code = activeCurrency) {
  try {
    const parts = new Intl.NumberFormat(localeFor(code), {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).formatToParts(0)
    return parts.find((p) => p.type === 'currency')?.value ?? code
  } catch {
    return code
  }
}

export function money(n) {
  return new Intl.NumberFormat(localeFor(activeCurrency), {
    style: 'currency',
    currency: activeCurrency,
    maximumFractionDigits: 0,
  }).format(n)
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTH_LABELS[m - 1]}`
}
