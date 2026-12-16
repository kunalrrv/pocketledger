import { useMemo } from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { CATEGORIES } from '../data/seed'
import { money } from '../utils/format'

export default function CategoryBreakdown({ transactions }) {
  const data = useMemo(() => {
    const byCategory = new Map()
    for (const t of transactions) {
      if (t.type !== 'expense') continue
      byCategory.set(t.category, (byCategory.get(t.category) || 0) + t.amount)
    }
    const rows = [...byCategory.entries()]
      .map(([id, value]) => {
        const cat = CATEGORIES.find((c) => c.id === id)
        return { name: cat ? cat.label : id, value, color: cat ? cat.color : '#94a3b8' }
      })
      .sort((a, b) => b.value - a.value)

    if (rows.length <= 6) return rows
    const kept = rows.slice(0, 5)
    const rest = rows.slice(5).reduce((s, r) => s + r.value, 0)
    return [...kept, { name: 'Other', value: rest, color: '#94a3b8' }]
  }, [transactions])

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold tracking-tight">Where it went</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">Expenses by category, this month</p>
      {data.length === 0 ? (
        <div className="mt-4 flex h-64 items-center justify-center text-sm text-slate-400">
          No expenses recorded this month
        </div>
      ) : (
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2} stroke="none">
                {data.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v, n) => [money(v), n]} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span className="text-xs text-slate-600 dark:text-slate-300">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
