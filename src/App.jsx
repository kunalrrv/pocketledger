import { useEffect, useMemo, useReducer, useState } from 'react'
import { useTransactions } from './hooks/useTransactions'
import { CATEGORIES } from './data/seed'
import { lastNMonthKeys, monthKey } from './utils/dates'
import { CURRENCIES } from './utils/currencies'
import { setCurrency, currencySymbol } from './utils/format'
import StatCards from './components/StatCards'
import MonthlyTrend from './components/MonthlyTrend'
import CategoryBreakdown from './components/CategoryBreakdown'
import TransactionsPanel from './components/TransactionsPanel'
import AddTransactionModal from './components/AddTransactionModal'
import AuthScreen from './components/AuthScreen'
import { auth } from './auth/auth'

const GearIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

export default function App() {
  const [session, setSession] = useState(() => auth.getSession())
  if (!session) return <AuthScreen onAuthed={setSession} />
  const signOut = () => {
    auth.signOut()
    setSession(null)
  }
  return <Ledger session={session} onSignOut={signOut} />
}

function Ledger({ session, onSignOut }) {
  const { transactions, addTransaction } = useTransactions(session.userId)
  const months = useMemo(() => lastNMonthKeys(6), [])
  const [month, setMonth] = useState(() => monthKey(new Date()))
  const [modalOpen, setModalOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('pocketledger.theme') !== 'light')
  const [currency, setCurrencyState] = useState(() => localStorage.getItem('pocketledger.currency') || 'INR')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('pocketledger.theme', dark ? 'dark' : 'light')
  }, [dark])

  const [, rerender] = useReducer((x) => x + 1, 0)
  useEffect(() => {
    setCurrency(currency)
    localStorage.setItem('pocketledger.currency', currency)
    rerender()
  }, [currency])

  const monthTxns = useMemo(
    () => transactions.filter((t) => t.date.startsWith(month)),
    [transactions, month],
  )

  const stats = useMemo(() => {
    const income = monthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expenses = monthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const byCategory = {}
    for (const t of monthTxns) {
      if (t.type === 'expense') byCategory[t.category] = (byCategory[t.category] || 0) + t.amount
    }
    const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]
    const topCategory = top
      ? { label: CATEGORIES.find((c) => c.id === top[0])?.label ?? top[0], amount: top[1] }
      : { label: 'None yet', amount: 0 }
    return { income, expenses, savings: income - expenses, topCategory }
  }, [monthTxns])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500 font-bold text-white">
              {currencySymbol(currency)}
            </span>
            <span className="font-semibold tracking-tight">PocketLedger</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
            >
              {[...months].reverse().map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
            <div className="relative">
              <button
                onClick={() => setSettingsOpen((o) => !o)}
                aria-label="Settings"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <GearIcon />
              </button>
              {settingsOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setSettingsOpen(false)} />
                  <div className="absolute right-0 top-11 z-30 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <label className="text-xs font-medium text-slate-500 dark:text-slate-400" htmlFor="currency-select">
                      Currency
                    </label>
                    <select
                      id="currency-select"
                      value={currency}
                      onChange={(e) => setCurrencyState(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name} ({c.code})
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs text-slate-400">
                      Amounts stay as entered; only the symbol and grouping change.
                    </p>
                  </div>
                </>
              )}
            </div>
            <button
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle dark mode"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              onClick={onSignOut}
              aria-label="Sign out"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {session.guest ? 'Exit' : 'Sign out'}
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
            >
              + Add
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <StatCards stats={stats} />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <MonthlyTrend months={months} transactions={transactions} />
          </div>
          <CategoryBreakdown transactions={monthTxns} />
        </div>
        <TransactionsPanel transactions={monthTxns} onAdd={() => setModalOpen(true)} />
        <p className="pt-2 text-center text-xs text-slate-400">
          Built with React, Vite and Tailwind CSS
        </p>
      </main>

      <AddTransactionModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={addTransaction} />
    </div>
  )
}
