import { useState } from 'react'
import './Login.css'

function Login({ onLogin, onShowRegister, onShowIndex, onShowAdminLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Login failed.')
        return
      }

      onLogin(data.user.email, data.user.name, data.user.role)
    } catch (error) {
      console.error('Login request failed:', error)
      setError(
        'Could not connect to the server. Make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <button className="auth-back" onClick={onShowIndex}>
          ← Back to home
        </button>

        <div className="auth-brand">🌊 FloodPath</div>

        <div className="auth-message">
          <span className="auth-eyebrow">
            FLOOD MANAGEMENT SYSTEM
          </span>

          <h1>
            Navigate safely.<br />
            Stay prepared.
          </h1>

          <p>
            Monitor flood conditions, explore reported flood zones
            and access relief information from one place.
          </p>

          <div className="auth-feature">
            ✓ Flood monitoring and reporting
          </div>

          <div className="auth-feature">
            ✓ Interactive flood map
          </div>

          <div className="auth-feature">
            ✓ Safer route planning prototype
          </div>
        </div>

        <p className="auth-footer">FloodPath</p>
      </section>

      <section className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <span className="auth-small-label">WELCOME BACK</span>

          <h2>Sign in to FloodPath</h2>

          <p className="auth-description">
            Enter your details to continue.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>

          <div className="password-field">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>

          <p className="auth-switch">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onShowRegister}
            >
              Create account
            </button>
          </p>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="auth-admin-link"
            onClick={onShowAdminLogin}
          >
            🔒 Sign in as Administrator
          </button>
        </form>
      </section>
    </main>
  )
}

export default Login
