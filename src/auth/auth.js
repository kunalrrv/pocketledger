import { sha256 } from 'js-sha256'

// Local-first accounts: users live in the app's own storage and passwords are
// salted + PBKDF2-hashed, never stored in plain text. The same module runs in
// the web app and the React Native companion (pure JS, no platform APIs).
const ITERATIONS = 5000

function utf8(str) {
  const out = []
  for (let i = 0; i < str.length; i++) {
    const c = str.codePointAt(i)
    if (c > 0xffff) i++
    if (c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return out
}

function hmacSha256(keyBytes, msgBytes) {
  let k = keyBytes.length > 64 ? sha256.array(keyBytes) : keyBytes.slice()
  while (k.length < 64) k.push(0)
  const inner = sha256.array([...k.map((b) => b ^ 0x36), ...msgBytes])
  return sha256.array([...k.map((b) => b ^ 0x5c), ...inner])
}

export function pbkdf2(password, salt, iterations = ITERATIONS) {
  const pw = utf8(String(password))
  let u = hmacSha256(pw, [...utf8(String(salt)), 0, 0, 0, 1])
  const out = u.slice()
  for (let i = 1; i < iterations; i++) {
    u = hmacSha256(pw, u)
    for (let j = 0; j < out.length; j++) out[j] ^= u[j]
  }
  return out.map((b) => b.toString(16).padStart(2, '0')).join('')
}

function randomSalt() {
  let s = ''
  for (let i = 0; i < 4; i++) s += Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0')
  return s
}

const jsonAdapter = {
  getItem: (k) => JSON.parse(localStorage.getItem(k) ?? 'null'),
  setItem: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  removeItem: (k) => localStorage.removeItem(k),
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function createAuth(storage, { usersKey = 'pocketledger.users.v1', sessionKey = 'pocketledger.session.v1' } = {}) {
  const read = (k, fallback) => {
    try {
      return storage.getItem(k) ?? fallback
    } catch {
      return fallback
    }
  }
  const write = (k, v) => {
    try {
      storage.setItem(k, v)
    } catch {
      // storage full or unavailable: auth still works for this session
    }
  }

  function sessionFor(user) {
    return { userId: user.id, name: user.name, email: user.email, guest: false }
  }

  function signUp({ name, email, password }) {
    email = String(email ?? '').trim().toLowerCase()
    if (!EMAIL_RE.test(email)) return { error: 'Enter a valid email address.' }
    if (!password || password.length < 8) return { error: 'Password must be at least 8 characters.' }
    const users = read(usersKey, {})
    if (users[email]) return { error: 'An account with this email already exists. Sign in instead.' }
    const salt = randomSalt()
    const user = {
      id: `u-${sha256(email + salt).slice(0, 12)}`,
      name: String(name ?? '').trim() || email.split('@')[0],
      email,
      salt,
      hash: pbkdf2(password, salt),
      createdAt: new Date().toISOString(),
    }
    users[email] = user
    write(usersKey, users)
    const session = sessionFor(user)
    write(sessionKey, session)
    return { user, session }
  }

  function signIn(email, password) {
    email = String(email ?? '').trim().toLowerCase()
    const user = read(usersKey, {})[email]
    if (!user) return { error: 'No account with that email yet. Try signing up.' }
    if (pbkdf2(password, user.salt) !== user.hash) return { error: 'Incorrect password.' }
    const session = sessionFor(user)
    write(sessionKey, session)
    return { user, session }
  }

  function guest() {
    const session = { userId: 'guest', name: 'Guest', email: null, guest: true }
    write(sessionKey, session)
    return session
  }

  function signOut() {
    storage.removeItem(sessionKey)
  }

  function getSession() {
    const s = read(sessionKey, null)
    return s && s.userId ? s : null
  }

  return { signUp, signIn, guest, signOut, getSession }
}

export const auth = createAuth(jsonAdapter)
export function dataKeyFor(userId) {
  return `pocketledger.transactions.v1:${userId}`
}
