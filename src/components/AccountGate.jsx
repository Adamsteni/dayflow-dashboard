import { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Moon, Smartphone, Sun } from 'lucide-react'
import { supabase, DAYFLOW_DATA_TABLE } from '../lib/supabase'
import App from '../App'
import './AccountGate.css'

const LEGACY_STORAGE_KEY = 'Dayflow-daily-todos-v1'
const LEGACY_WALLPAPER_KEY = 'Dayflow-custom-wallpaper-v1'
const MIGRATION_KEY = 'Dayflow-account-local-migration-v1'
const AUTH_THEME_KEY = 'Dayflow-sign-in-theme-v1'
const AUTH_REDIRECT_URL = import.meta.env.VITE_AUTH_REDIRECT_URL
  || `${window.location.origin}${import.meta.env.BASE_URL}`

function legacyDataForFirstAccount() {
  try {
    const data = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || 'null')
    if (!data || !Array.isArray(data.tasks)) return null
    data.wallpaper = localStorage.getItem(LEGACY_WALLPAPER_KEY) || ''
    return data
  } catch {
    return null
  }
}

async function loadOrCreateAccountData(userId) {
  const { data: row, error } = await supabase
    .from(DAYFLOW_DATA_TABLE)
    .select('data')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (row?.data) {
    if (!localStorage.getItem(MIGRATION_KEY)) localStorage.setItem(MIGRATION_KEY, userId)
    return row.data
  }

  const migratedTo = localStorage.getItem(MIGRATION_KEY)
  const initialData = migratedTo ? null : legacyDataForFirstAccount()

  if (initialData) {
    const { error: saveError } = await supabase
      .from(DAYFLOW_DATA_TABLE)
      .upsert({ user_id: userId, data: initialData, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    if (saveError) throw saveError
  }
  if (!migratedTo) localStorage.setItem(MIGRATION_KEY, userId)
  return initialData
}

function measurePasswordStrength(password) {
  const checks = [
    { label: '8 or more characters', passed: password.length >= 8 },
    { label: 'Uppercase and lowercase', passed: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: 'At least one number', passed: /\d/.test(password) },
    { label: 'At least one symbol', passed: /[^A-Za-z0-9]/.test(password) },
  ]
  const score = checks.filter((check) => check.passed).length
  return { checks, score, isStrong: score === checks.length }
}

function PasswordStrength({ value }) {
  const { checks, score } = measurePasswordStrength(value)
  const level = !value ? 'empty' : score === 4 ? 'strong' : score >= 2 ? 'fair' : 'weak'
  const label = level === 'empty' ? 'Type a password' : level === 'strong' ? 'Strong' : level === 'fair' ? 'Not strong enough' : 'Weak password'

  return (
    <div className="password-strength" data-strength={level} aria-live="polite">
      <div className="password-strength-heading">
        <span>Password strength</span>
        <strong>{label}</strong>
      </div>
      <div className="password-strength-bars" aria-hidden="true">
        {checks.map((check, index) => <span key={check.label} className={index < score ? 'is-filled' : ''} />)}
      </div>
      <ul className="password-strength-checks">
        {checks.map((check) => (
          <li key={check.label} className={check.passed ? 'is-passed' : ''}>
            <span aria-hidden="true">{check.passed ? '✓' : '·'}</span>{check.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function AccountScreen({ onSession, initialRecoveryMode = false, onRecoveryComplete = () => {} }) {
  const [authThemeMode, setAuthThemeMode] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_THEME_KEY)
      if (saved === 'dark' || saved === 'white') return saved
    } catch {
      // Use the device preference if browser storage is unavailable.
    }
    return 'system'
  })
  const [systemAuthTheme, setSystemAuthTheme] = useState(() =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'white'
  )
  const authTheme = authThemeMode === 'system' ? systemAuthTheme : authThemeMode
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('Teni')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [recoveryMode, setRecoveryMode] = useState(initialRecoveryMode)
  const [newPassword, setNewPassword] = useState('')
  const passwordToCheck = recoveryMode ? newPassword : password
  const passwordStrength = measurePasswordStrength(passwordToCheck)

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!preference) return undefined
    const updateSystemTheme = (event) => setSystemAuthTheme(event.matches ? 'dark' : 'white')
    setSystemAuthTheme(preference.matches ? 'dark' : 'white')
    preference.addEventListener('change', updateSystemTheme)
    return () => preference.removeEventListener('change', updateSystemTheme)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', authTheme)
    document.documentElement.setAttribute('data-glass', 'true')
  }, [authTheme])

  function chooseAuthTheme(nextTheme) {
    setAuthThemeMode(nextTheme)
    try {
      if (nextTheme === 'system') localStorage.removeItem(AUTH_THEME_KEY)
      else localStorage.setItem(AUTH_THEME_KEY, nextTheme)
    } catch {
      // The appearance switch still works for this page view.
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if ((recoveryMode || mode === 'signup') && !passwordStrength.isStrong) {
      setMessageType('error')
      setMessage('Choose a strong password by meeting all four requirements.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      if (recoveryMode) {
        const { error } = await supabase.auth.updateUser({ password: newPassword })
        if (error) throw error
        setRecoveryMode(false)
        onRecoveryComplete()
        setMessageType('success')
        setMessage('Password updated. You’re signed in.')
        return
      }

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() || 'Teni' },
            emailRedirectTo: AUTH_REDIRECT_URL,
          },
        })
        if (error) throw error
        if (data.session) onSession(data.session)
        else {
          setMessageType('success')
          setMessage('Check your email for a confirmation link to finish creating your account.')
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
        onSession(data.session)
      }
    } catch (error) {
      setMessageType('error')
      const isInvalidSignIn = mode === 'signin' && (
        error.code === 'invalid_credentials'
        || error.message?.toLowerCase().includes('invalid login credentials')
      )
      setMessage(isInvalidSignIn ? 'Invalid email or password.' : error.message || 'Could not complete that request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleResetPassword() {
    if (!email.trim()) {
      setMessageType('error')
      setMessage('Enter your email address first, then choose Forgot password.')
      return
    }
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: AUTH_REDIRECT_URL,
    })
    setBusy(false)
    setMessageType(error ? 'error' : 'success')
    setMessage(error?.message || 'Password reset link sent. Check your email.')
  }

  async function handleResendConfirmation() {
    if (!email.trim()) {
      setMessageType('error')
      setMessage('Enter your email address first, then choose Resend confirmation email.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: AUTH_REDIRECT_URL },
      })
      if (error) throw error
      setMessageType('success')
      setMessage('If this account needs confirmation, a new link has been sent. Check your email.')
    } catch (error) {
      setMessageType('error')
      setMessage(error.message || 'Could not resend the confirmation email. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const title = recoveryMode ? 'Choose a new password' : mode === 'signup' ? 'Create your account' : 'Welcome back'

  return (
    <main className="account-page">
      <section className="account-card" aria-labelledby="account-title">
        <div className="account-brand">
          <img src={`${import.meta.env.BASE_URL}dayflow-icon.svg`} alt="" />
          <span>Dayflow</span>
          <span className="account-brand-dot" />
        </div>
        <p className="account-eyebrow">YOUR DAY, IN FLOW</p>
        <h1 id="account-title">{title}</h1>
        <p className="account-description">
          {recoveryMode
            ? 'Set a new password for your Dayflow account.'
            : mode === 'signup'
              ? 'Create an account to keep your tasks and settings with you.'
              : 'Sign in to pick up right where you left off.'}
        </p>

        {!recoveryMode && (
          <div className="account-mode-switch" role="tablist" aria-label="Account action">
            <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'is-active' : ''} onClick={() => { setMode('signin'); setMessage('') }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'is-active' : ''} onClick={() => { setMode('signup'); setMessage('') }}>Create account</button>
          </div>
        )}

        <form className="account-form" onSubmit={handleSubmit}>
          {recoveryMode ? (
            <label className="account-field">
              <span>New password</span>
              <span className="account-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <input required minLength={8} autoComplete="new-password" type={showPassword ? 'text' : 'password'} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 8 characters" />
                <button type="button" className="account-password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </span>
              <PasswordStrength value={newPassword} />
            </label>
          ) : (
            <>
              {mode === 'signup' && (
                <label className="account-field">
                  <span>Display name</span>
                  <span className="account-input-wrap">
                    <input required maxLength={40} autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="What should Dayflow call you?" />
                  </span>
                </label>
              )}
              <label className="account-field">
                <span>Email address</span>
                <span className="account-input-wrap">
                  <Mail size={17} aria-hidden="true" />
                  <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                </span>
              </label>
              <label className="account-field">
                <span>Password</span>
                <span className="account-input-wrap">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <input required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'} />
                  <button type="button" className="account-password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </span>
              </label>
              {mode === 'signup' && <PasswordStrength value={password} />}
              {mode === 'signin' && (
                <div className="account-signin-links">
                  <button type="button" className="account-forgot" onClick={handleResetPassword} disabled={busy}>Forgot password?</button>
                  <button type="button" className="account-forgot" onClick={handleResendConfirmation} disabled={busy}>Resend confirmation email</button>
                </div>
              )}
            </>
          )}
          {message && <p className={`account-message is-${messageType}`} role="status">{messageType === 'success' && <CheckCircle2 size={16} aria-hidden="true" />}{message}</p>}
          <button className="account-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : recoveryMode ? 'Save new password' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>
        {recoveryMode && <button type="button" className="account-back" onClick={() => setRecoveryMode(false)}><ArrowLeft size={15} /> Back to sign in</button>}
        <p className="account-privacy-note"><LockKeyhole size={13} /> Your account data is private to you.</p>
        <div className="account-theme-mark" role="group" aria-label="Sign-in and sign-up page appearance">
          <button type="button" className={`account-theme-button ${authTheme === 'white' ? 'is-active' : ''}`} onClick={() => chooseAuthTheme('white')} aria-label="Use light appearance" title="Light appearance" aria-pressed={authTheme === 'white'}>
            <Sun size={14} aria-hidden="true" />
          </button>
          <button type="button" className={`account-theme-button ${authTheme === 'dark' ? 'is-active' : ''}`} onClick={() => chooseAuthTheme('dark')} aria-label="Use dark appearance" title="Dark appearance" aria-pressed={authTheme === 'dark'}>
            <Moon size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    </main>
  )
}

export default function AccountGate() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [accountData, setAccountData] = useState(null)
  const [dataReady, setDataReady] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [passwordRecovery, setPasswordRecovery] = useState(false)

  useEffect(() => {
    if (!supabase) return undefined
    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true)
      if (!nextSession) {
        setPasswordRecovery(false)
        setAccountData(null)
        setDataReady(false)
        setLoadError('')
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !session?.user?.id) return undefined
    let cancelled = false
    setDataReady(false)
    setLoadError('')
    loadOrCreateAccountData(session.user.id)
      .then((data) => {
        if (cancelled) return
        setAccountData(data)
        setDataReady(true)
      })
      .catch((error) => {
        if (cancelled) return
        const message = error.message || ''
        setLoadError(
          message.includes(DAYFLOW_DATA_TABLE) && (message.includes('schema cache') || error.code === '42P01' || error.code === 'PGRST205')
            ? 'Dayflow’s private data table is not set up yet. Run supabase/dayflow_user_data.sql in your Supabase SQL Editor, then try again.'
            : message || 'Could not load your account data.'
        )
        setDataReady(true)
      })
    return () => { cancelled = true }
  }, [session?.user?.id, loadAttempt])

  if (!supabase) return <App />
  if (!authReady) return <div className="account-loading" role="status">Opening Dayflow…</div>
  if (passwordRecovery) return <AccountScreen onSession={setSession} initialRecoveryMode onRecoveryComplete={() => setPasswordRecovery(false)} />
  if (!session) return <AccountScreen onSession={setSession} />
  if (!dataReady) return <div className="account-loading" role="status">Loading your Dayflow…</div>
  if (loadError) {
    return (
      <main className="account-page">
        <section className="account-card account-error-card">
          <div className="account-brand"><img src={`${import.meta.env.BASE_URL}dayflow-icon.svg`} alt="" /><span>Dayflow</span></div>
          <h1>Couldn’t load your data</h1>
          <p className="account-message is-error">{loadError}</p>
          <button className="account-submit" onClick={() => { setDataReady(false); setLoadError(''); setLoadAttempt((attempt) => attempt + 1) }}>Try again</button>
          <button className="account-back" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </section>
      </main>
    )
  }

  return <App accountUser={session.user} accountData={accountData} supabase={supabase} onSignOut={() => supabase.auth.signOut()} onDeleteAccount={async () => {
    const { error } = await supabase.functions.invoke('delete-account')
    if (error) throw error
    await supabase.auth.signOut()
  }} />
}
