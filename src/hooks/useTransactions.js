import { useCallback, useEffect, useState } from 'react'
import { generateSeedTransactions } from '../data/seed'
import { dataKeyFor } from '../auth/auth'

export function useTransactions(userId) {
  function load() {
    try {
      const raw = localStorage.getItem(dataKeyFor(userId))
      if (raw) return JSON.parse(raw)
      // First entry for this user: adopt anything saved before accounts existed.
      const legacy = localStorage.getItem('pocketledger.transactions.v1')
      if (legacy) return JSON.parse(legacy)
    } catch {
      // Corrupted storage falls through to fresh seed data.
    }
    return generateSeedTransactions()
  }

  const [transactions, setTransactions] = useState(load)

  useEffect(() => {
    localStorage.setItem(dataKeyFor(userId), JSON.stringify(transactions))
  }, [transactions, userId])

  const addTransaction = useCallback((txn) => {
    setTransactions((prev) => [{ ...txn, id: `txn-${Date.now()}` }, ...prev])
  }, [])

  return { transactions, addTransaction }
}
