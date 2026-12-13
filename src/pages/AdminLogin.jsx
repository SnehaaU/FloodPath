import { useState } from 'react'
import './AdminLogin.css'

function AdminLogin({ onAdminLogin, onShowUserLogin, onShowIndex }) {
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
          headers: { 'Content-Type': 'application/json' },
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

      // Reject non-admins right on the client
      if (data.user.role !== 'admin') {
        setError(
          'This account does not have administrator privileges.'
        )
        return
      }

      // Pass control back to App.jsx
      onAdminLogin(data.user.email, data.user.name)
    } catch (err) {
      console.error('Admin login failed:', err)
      setError(
        'Could not connect to the server. Make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      {/* ---------- LEFT VISUAL ---------- */}
      <section className="admin-visual">
        <button className="admin-back" onClick={onShowIndex}>
          ← Back to home
        </button>

        <div className="admin-brand">🌊 FloodPath</div>

        <div className="admin-message">
          <span className="admin-eyebrow">ADMINISTRATOR ACCESS</span>

          <h1>
            Manage flood<br />
            information.
          </h1>

          <p>
            Add confirmed flood reports, verify citizen submissions,
            and keep the map accurate for everyone.
          </p>

          <div className="admin-feature">🔒 Restricted access</div>
          <div className="admin-feature">＋ Add &amp; update flood zones</div>
          <div className="admin-feature">📥 Review pending reports</div>
        </div>

        <p className="admin-footer">© FloodPath · Admin Console</p>
      </section>

      {/* ---------- RIGHT FORM ---------- */}
      <section className="admin-form-side">
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          <span className="admin-small-label">ADMIN CONSOLE</span>

          <h2>Sign in as administrator</h2>

          <p className="admin-description">
            Authorised personnel only. All actions are logged.
          </p>

          {error && (
            <div className="admin-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <label htmlFor="admin-email">Admin email</label>
          <input
            id="admin-email"
            type="email"
            placeholder="admin@floodpath.app"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="admin-password">Password</label>
          <div className="admin-password-field">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="admin-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            className="admin-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Verifying…' : 'Sign In as Admin →'}
          </button>

          <p className="admin-switch">
            Not an administrator?{' '}
            <button type="button" onClick={onShowUserLogin}>
              User sign in
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}

export default AdminLogin