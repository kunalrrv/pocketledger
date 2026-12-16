import { useEffect, useState } from 'react'
import { CATEGORIES } from '../data/seed'
import { todayISO } from '../utils/dates'

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950'
const labelCls = 'mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300'

export default function AddTransactionModal({ open, onClose, onSave }) {
  const [form, setForm] = useState(() => emptyForm())

  function emptyForm() {
    return { date: todayISO(), description: '', amount: '', type: 'expense', category: '' }
  }

  useEffect(() => {
    if (open) setForm(emptyForm())
  }, [open])

  if (!open) return null

  const options = CATEGORIES.filter((c) => c.type === form.type)
  const valid = form.description.trim().length > 0 && Number(form.amount) > 0 && form.category !== ''

  const set = (key) => (e) => {
    const value = e.target.value
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'type') next.category = ''
      return next
    })
  }

  function submit(e) {
    e.preventDefault()
    if (!valid) return
    onSave({
      date: form.date,
      description: form.description.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold tracking-tight">Add transaction</h2>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {['expense', 'income'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, type: t, category: '' }))}
              className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition ${
                form.type === t
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                  : 'border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className={labelCls} htmlFor="pl-desc">Description</label>
            <input id="pl-desc" value={form.description} onChange={set('description')} placeholder="What was it for?" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls} htmlFor="pl-amount">Amount (₹)</label>
              <input id="pl-amount" type="number" min="1" value={form.amount} onChange={set('amount')} placeholder="0" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="pl-date">Date</label>
              <input id="pl-date" type="date" value={form.date} onChange={set('date')} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls} htmlFor="pl-cat">Category</label>
            <select id="pl-cat" value={form.category} onChange={set('category')} className={inputCls}>
              <option value="">Choose a category</option>
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add transaction
          </button>
        </div>
      </form>
    </div>
  )
}
