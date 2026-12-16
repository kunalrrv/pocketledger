import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createAuth, pbkdf2, dataKeyFor } from '../auth'

function fakeStorage() {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  }
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('auth', () => {
  it('hashes passwords with PBKDF2, salted and deterministic', () => {
    const h1 = pbkdf2('hunter2secret', 'salt-1')
    const h2 = pbkdf2('hunter2secret', 'salt-1')
    const h3 = pbkdf2('hunter2secret', 'salt-2')
    expect(h1).toMatch(/^[0-9a-f]{64}$/)
    expect(h1).toBe(h2)
    expect(h1).not.toBe(h3)
    expect(pbkdf2('hunter2secret!', 'salt-1')).not.toBe(h1)
  })

  it('signs up, signs in and persists the session', () => {
    const store = fakeStorage()
    const a = createAuth(store)
    expect(a.signUp({ name: 'Kunal', email: 'kunal@example.com', password: 'longenough1' })).toMatchObject({
      session: { name: 'Kunal', email: 'kunal@example.com' },
    })
    expect(a.getSession()).toMatchObject({ email: 'kunal@example.com' })

    const users = store.getItem('pocketledger.users.v1')
    expect(users['kunal@example.com'].hash).toMatch(/^[0-9a-f]{64}$/)
    expect(JSON.stringify(users)).not.toContain('longenough1')

    const b = createAuth(store)
    expect(b.signOut()).toBeUndefined()
    expect(b.getSession()).toBeNull()
    expect(b.signIn('kunal@example.com', 'wrong-password').error).toMatch(/Incorrect password/)
    expect(b.signIn('kunal@example.com', 'longenough1')).toMatchObject({ session: { name: 'Kunal' } })
  })

  it('rejects duplicate emails and invalid input', () => {
    const a = createAuth(fakeStorage())
    a.signUp({ name: 'K', email: 'k@x.com', password: 'longenough1' })
    expect(a.signUp({ name: 'K', email: 'k@x.com', password: 'other-pass-1' }).error).toMatch(/already exists/)
    expect(a.signUp({ name: 'K', email: 'not-an-email', password: 'longenough1' }).error).toMatch(/valid email/)
    expect(a.signUp({ name: 'K', email: 'k2@x.com', password: 'short' }).error).toMatch(/8 characters/)
    expect(a.signIn('nobody@x.com', 'longenough1').error).toMatch(/No account/)
  })

  it('scopes data keys per user and keeps a guest key', () => {
    expect(dataKeyFor('u-abc')).toBe('pocketledger.transactions.v1:u-abc')
    expect(dataKeyFor('guest')).toBe('pocketledger.transactions.v1:guest')
  })

  it('guest session starts signed in and signs out cleanly', () => {
    const a = createAuth(fakeStorage())
    expect(a.guest()).toMatchObject({ userId: 'guest', guest: true })
    expect(a.getSession()).toMatchObject({ userId: 'guest' })
    a.signOut()
    expect(a.getSession()).toBeNull()
  })
})
