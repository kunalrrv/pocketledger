import { useCallback, useEffect, useState } from 'react'
import { generateSeedTransactions } from '../data/seed'

const STORAGE_KEY = 'pocketledger.transactions.v1'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Corrupted storage falls through to fresh seed data.
  }
  return generateSeedTransactions()
}

export function useTransactions() {
  const [transactions, setTransactions] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
  }, [transactions])

  const addTransaction = useCallback((txn) => {
    setTransactions((prev) => [{ ...txn, id: `txn-${Date.now()}` }, ...prev])
  }, [])

  return { transactions, addTransaction }
}
