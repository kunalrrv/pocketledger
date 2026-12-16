import { useMemo, useState } from 'react'
import { CATEGORIES } from '../data/seed'
import { money, shortDate } from '../utils/format'

export default function TransactionsPanel({ transactions, onAdd }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions
      .filter((t) => (category === 'all' ? true : t.category === category))
      .filter((t) => (q ? t.description.toLowerCase().includes(q) : true))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [transactions, query, category])

  const visible = filtered.slice(0, 12)

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
        <div>
          <h2 className="font-semibold tracking-tight">Transactions</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} this month
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search descriptions"
            className="w-44 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <button
            onClick={onAdd}
            className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
          >
            + Add
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-400">Nothing matches those filters</p>
      ) : (
        <ul>
          {visible.map((t) => {
            const cat = CATEGORIES.find((c) => c.id === t.category)
            return (
              <li key={t.id} className="flex items-center gap-3 border-b border-slate-100 px-5 py-3 last:border-0 dark:border-slate-800">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: cat ? cat.color : '#94a3b8' }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.description}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{cat ? cat.label : t.category}</p>
                </div>
                <span className="text-xs text-slate-400">{shortDate(t.date)}</span>
                <span className={`w-24 text-right text-sm font-medium tabular-nums ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200'}`}>
                  {t.type === 'income' ? '+' : '-'}
                  {money(t.amount)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
