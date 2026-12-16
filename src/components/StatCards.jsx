import { money } from '../utils/format'

export default function StatCards({ stats }) {
  const cards = [
    { label: 'Income', value: stats.income, accent: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Expenses', value: stats.expenses, accent: 'text-rose-600 dark:text-rose-400' },
    {
      label: 'Net saved',
      value: stats.savings,
      accent: stats.savings >= 0 ? 'text-sky-600 dark:text-sky-400' : 'text-rose-600 dark:text-rose-400',
    },
    {
      label: 'Top spend',
      value: stats.topCategory.amount,
      sub: stats.topCategory.label,
      accent: 'text-slate-900 dark:text-white',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
          {card.sub ? (
            <>
              <p className={`mt-2 text-2xl font-semibold tracking-tight ${card.accent}`}>{card.sub}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{money(card.value)} this month</p>
            </>
          ) : (
            <p className={`mt-2 text-2xl font-semibold tracking-tight ${card.accent}`}>{money(card.value)}</p>
          )}
        </div>
      ))}
    </div>
  )
}
