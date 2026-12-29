import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { api, setUser } from './api'

export default function Auth({ signup }) {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { state } = useLocation()
  const p = form.password
  const score = [p.length >= 8, /[a-z]/.test(p), /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length
  const field = name => ({ name, value: form[name], required: true,
    onChange: e => setForm({ ...form, [name]: e.target.value }) })

  async function submit(e) {
    e.preventDefault()
    const username = form.username.trim()
    if (signup && username.length < 3) return setError('Use at least 3 characters for your username.')
    if (signup && p.length < 6) return setError('Use at least 6 characters for your password.')
    setBusy(true); setError('')
    try {
      const body = signup ? { username, email: form.email.trim(), password: p } : { username, password: p }
      setUser(await api(signup ? 'users' : 'users/login', body))
      navigate(state?.from || '/', { replace: true })
    } catch (err) { setError(err.message); setBusy(false) }
  }

  return (
    <main className="auth">
      <section className="pitch">
        <h1>LiveChatX</h1>
        <p>Open a room, share the link, start talking.</p>
      </section>
      <form className="stack" onSubmit={submit}>
        <h2>{signup ? 'Create your account' : 'Sign in'}</h2>
        <label>Username<input {...field('username')} autoComplete="username" /></label>
        {signup && <label>Email<input {...field('email')} type="email" autoComplete="email" /></label>}
        <label>Password<input {...field('password')} type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} /></label>
        <button type="button" className="link" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'} password</button>
        {signup && p && <><meter min="0" max="5" low="3" high="4" optimum="5" value={score} /><small>{['Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Strong'][score]}</small></>}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
        <p>{signup ? 'Have an account? ' : 'New here? '}<Link to={signup ? '/signin' : '/signup'} state={state}>{signup ? 'Sign in' : 'Create an account'}</Link></p>
      </form>
    </main>
  )
}
