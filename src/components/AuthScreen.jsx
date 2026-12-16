import { useState } from 'react'
import { auth } from '../auth/auth'

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950'
const labelCls = 'mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300'

export default function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const result = mode === 'signup' ? auth.signUp({ name, email, password }) : auth.signIn(email, password)
    if (result.error) setError(result.error)
    else onAuthed(result.session)
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500 font-bold text-white">₹</span>
          <div>
            <h1 className="font-semibold tracking-tight">PocketLedger</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Know where every rupee goes</p>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 text-sm dark:bg-slate-800">
          <button
            type="button"
            onClick={() => { setMode('signin'); setError('') }}
            className={mode === 'signin' ? 'rounded-md bg-white py-1.5 font-medium shadow-sm dark:bg-slate-950' : 'py-1.5 text-slate-500'}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError('') }}
            className={mode === 'signup' ? 'rounded-md bg-white py-1.5 font-medium shadow-sm dark:bg-slate-950' : 'py-1.5 text-slate-500'}
          >
            Create account
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3" data-testid="auth-form">
          {mode === 'signup' && (
            <div>
              <label className={labelCls} htmlFor="auth-name">Name</label>
              <input id="auth-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={inputCls} />
            </div>
          )}
          <div>
            <label className={labelCls} htmlFor="auth-email">Email</label>
            <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="auth-password">Password</label>
            <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'} className={inputCls} />
          </div>

          {error && <p className="text-sm text-red-500" role="alert">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
          >
            {mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => onAuthed(auth.guest())}
          className="mt-4 w-full text-center text-sm text-slate-500 underline-offset-2 hover:underline dark:text-slate-400"
        >
          Explore without an account
        </button>
      </div>
    </div>
  )
}
