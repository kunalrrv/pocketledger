import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTransactions } from '../useTransactions'
import { generateSeedTransactions } from '../../data/seed'

const KEY = 'pocketledger.transactions.v1'

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('useTransactions', () => {
  it('loads seed data when storage is empty', () => {
    const { result } = renderHook(() => useTransactions())
    expect(result.current.transactions.length).toBeGreaterThan(0)
    expect(result.current.transactions).toEqual(generateSeedTransactions())
  })

  it('loads saved transactions from localStorage', () => {
    const saved = [{ id: 'txn-1', date: '2026-01-05', description: 'Salary', amount: 5000, type: 'income', category: 'salary' }]
    localStorage.setItem(KEY, JSON.stringify(saved))
    const { result } = renderHook(() => useTransactions())
    expect(result.current.transactions).toEqual(saved)
  })

  it('falls back to seed data when storage is corrupted', () => {
    localStorage.setItem(KEY, '{not json')
    const { result } = renderHook(() => useTransactions())
    expect(result.current.transactions).toEqual(generateSeedTransactions())
  })

  it('addTransaction prepends a new transaction and persists it', () => {
    const { result } = renderHook(() => useTransactions())
    const before = result.current.transactions.length
    const txn = { date: '2026-12-01', description: 'Cab to airport', amount: 950, type: 'expense', category: 'transport' }
    act(() => result.current.addTransaction(txn))
    expect(result.current.transactions).toHaveLength(before + 1)
    expect(result.current.transactions[0]).toMatchObject({ description: 'Cab to airport', amount: 950 })
    expect(result.current.transactions[0].id).toMatch(/^txn-/)
    const stored = JSON.parse(localStorage.getItem(KEY))
    expect(stored).toHaveLength(before + 1)
    expect(stored[0].description).toBe('Cab to airport')
  })
})
