import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatCards from '../StatCards'
import { setCurrency } from '../../utils/format'

beforeEach(() => setCurrency('INR'))

describe('StatCards', () => {
  it('renders the four stat cards with formatted amounts', () => {
    render(<StatCards stats={{ income: 242410, expenses: 50985, savings: 191425, topCategory: { label: 'Rent', amount: 24000 } }} />)
    expect(screen.getByText('Income')).toBeInTheDocument()
    expect(screen.getByText('₹2,42,410')).toBeInTheDocument()
    expect(screen.getByText('Expenses')).toBeInTheDocument()
    expect(screen.getByText('₹50,985')).toBeInTheDocument()
    expect(screen.getByText('Net saved')).toBeInTheDocument()
    expect(screen.getByText('₹1,91,425')).toBeInTheDocument()
    expect(screen.getByText('Top spend')).toBeInTheDocument()
    expect(screen.getByText('Rent')).toBeInTheDocument()
    expect(screen.getByText('₹24,000 this month')).toBeInTheDocument()
  })
})
