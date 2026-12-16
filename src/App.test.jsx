import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

vi.mock('./components/MonthlyTrend', () => ({ default: () => <div data-testid="trend" /> }))
vi.mock('./components/CategoryBreakdown', () => ({ default: () => <div data-testid="breakdown" /> }))

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(
    'pocketledger.session.v1',
    JSON.stringify({ userId: 'guest', name: 'Guest', email: null, guest: true }),
  )
})

describe('App', () => {
  it('renders header, stat cards and transactions panel', () => {
    render(<App />)
    expect(screen.getByText('PocketLedger')).toBeInTheDocument()
    expect(screen.getByText('Income')).toBeInTheDocument()
    expect(screen.getByText('Transactions')).toBeInTheDocument()
    expect(screen.getByText(/entries this month/)).toBeInTheDocument()
  })
})
