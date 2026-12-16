import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TransactionsPanel from '../TransactionsPanel'

const txns = [
  { id: '1', date: '2026-12-10', description: 'Fuel', amount: 1200, type: 'expense', category: 'transport' },
  { id: '2', date: '2026-12-08', description: 'BigBasket run', amount: 3200, type: 'expense', category: 'groceries' },
  { id: '3', date: '2026-12-01', description: 'Salary', amount: 150000, type: 'income', category: 'salary' },
]

describe('TransactionsPanel', () => {
  it('lists entries newest first with the count', () => {
    render(<TransactionsPanel transactions={txns} onAdd={() => {}} />)
    expect(screen.getByText('3 entries this month')).toBeInTheDocument()
    const items = screen.getAllByText(/Fuel|BigBasket run|Salary/)
    expect(items[0]).toHaveTextContent('Salary')
  })

  it('filters by search text', async () => {
    render(<TransactionsPanel transactions={txns} onAdd={() => {}} />)
    await userEvent.type(screen.getByPlaceholderText('Search descriptions'), 'fuel')
    expect(screen.getByText('Fuel')).toBeInTheDocument()
    expect(screen.queryByText('BigBasket run')).not.toBeInTheDocument()
    expect(screen.getByText('1 entry this month')).toBeInTheDocument()
  })

  it('filters by category', async () => {
    render(<TransactionsPanel transactions={txns} onAdd={() => {}} />)
    await userEvent.selectOptions(screen.getByRole('combobox'), 'groceries')
    expect(screen.getByText('BigBasket run')).toBeInTheDocument()
    expect(screen.queryByText('Fuel')).not.toBeInTheDocument()
  })
})
