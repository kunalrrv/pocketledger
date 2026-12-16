import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { monthLabel } from '../utils/dates'
import { money } from '../utils/format'

export default function MonthlyTrend({ months, transactions }) {
  const data = months.map((key) => {
    const rows = transactions.filter((t) => t.date.startsWith(key))
    return {
      name: monthLabel(key),
      Income: rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      Expenses: rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    }
  })

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="font-semibold tracking-tight">Income vs expenses</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400">Last 6 months</p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.25} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: '#64748b' }} />
            <YAxis
              tickFormatter={(v) => `${Math.round(v / 1000)}k`}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              width={44}
              tick={{ fill: '#64748b' }}
            />
            <Tooltip
              formatter={(value) => money(value)}
              cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
              contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
            />
            <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={28} />
            <Bar dataKey="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
