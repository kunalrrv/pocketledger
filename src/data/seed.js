// Deterministic mock data so the demo always looks the same on first load.
export const CATEGORIES = [
  { id: 'salary', label: 'Salary', color: '#10b981', type: 'income' },
  { id: 'freelance', label: 'Freelance', color: '#3b82f6', type: 'income' },
  { id: 'rent', label: 'Rent', color: '#f59e0b', type: 'expense' },
  { id: 'groceries', label: 'Groceries', color: '#22c55e', type: 'expense' },
  { id: 'dining', label: 'Dining out', color: '#ef4444', type: 'expense' },
  { id: 'transport', label: 'Transport', color: '#8b5cf6', type: 'expense' },
  { id: 'utilities', label: 'Utilities', color: '#06b6d4', type: 'expense' },
  { id: 'entertainment', label: 'Entertainment', color: '#ec4899', type: 'expense' },
  { id: 'shopping', label: 'Shopping', color: '#f97316', type: 'expense' },
]

const fmt = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`

// Tiny linear congruential generator: same seed, same transactions, every time.
function lcg(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const DESCRIPTIONS = {
  groceries: ['BigBasket run', 'Local kirana', 'Vegetables and fruit'],
  dining: ['Dinner with friends', 'Cafe visit', 'Food delivery'],
  transport: ['Cab rides', 'Fuel', 'Metro card top-up'],
  utilities: ['Electricity bill', 'Broadband', 'Mobile plan'],
  entertainment: ['Movie night', 'Concert ticket', 'Streaming subscription'],
  shopping: ['Online order', 'Household supplies'],
}

const RANGES = {
  groceries: [1200, 6000],
  dining: [300, 3500],
  transport: [80, 1200],
  utilities: [500, 3500],
  entertainment: [200, 2500],
  shopping: [500, 8000],
}

export function generateSeedTransactions() {
  const rand = lcg(42)
  const txns = []
  const today = new Date()

  for (let i = 5; i >= 0; i--) {
    const base = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const y = base.getFullYear()
    const m = base.getMonth()
    const daysInMonth = new Date(y, m + 1, 0).getDate()
    const maxDay = i === 0 ? today.getDate() : daysInMonth

    const push = (day, description, categoryId, amount) => {
      const cat = CATEGORIES.find((c) => c.id === categoryId)
      txns.push({
        id: `seed-${txns.length + 1}`,
        date: fmt(y, m, Math.min(day, maxDay)),
        description,
        category: categoryId,
        type: cat.type,
        amount: Math.round(amount),
      })
    }

    push(1, 'Monthly salary', 'salary', 185000 + rand() * 8000)
    push(3, 'Apartment rent', 'rent', 32000)
    if (rand() > 0.4) {
      push(12 + Math.floor(rand() * 10), 'Freelance invoice', 'freelance', 25000 + rand() * 40000)
    }

    const expenseCats = ['groceries', 'dining', 'transport', 'utilities', 'entertainment', 'shopping']
    const count = 10 + Math.floor(rand() * 6)
    for (let j = 0; j < count; j++) {
      const cat = expenseCats[Math.floor(rand() * expenseCats.length)]
      const options = DESCRIPTIONS[cat]
      const [lo, hi] = RANGES[cat]
      push(1 + Math.floor(rand() * maxDay), options[Math.floor(rand() * options.length)], cat, lo + rand() * (hi - lo))
    }
  }

  return txns
}
