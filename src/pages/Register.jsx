import { useState } from 'react'
import './Login.css'

function Register({ onRegister, onShowLogin, onShowIndex }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  /* ---------- password strength (UI only) ---------- */
  function getStrength(pw) {
    if (!pw) return { level: 0, label: '', color: '#e3e9ee' }
    let score = 0
    if (pw.length >= 8) score++
    if (/[A-Z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^A-Za-z0-9]/.test(pw)) score++

    if (score <= 1) return { level: 1, label: 'Weak',   color: '#e05151' }
    if (score === 2) return { level: 2, label: 'Fair',   color: '#e3a13a' }
    if (score === 3) return { level: 3, label: 'Good',   color: '#4aa8d8' }
    return { level: 4, label: 'Strong', color: '#1c9c6e' }
  }

  const strength = getStrength(password)

  /* ---------- submit (backend call UNCHANGED) ---------- */
  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!agree) {
      setError('Please accept the terms to continue.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Registration failed.')
        return
      }

      // Notify parent (App.jsx) if a handler was provided
      if (typeof onRegister === 'function') {
        onRegister({ name: name.trim(), email: email.trim() })
      }

      // Move to login page
      onShowLogin()
    } catch (err) {
      console.error('Registration request failed:', err)
      setError(
        'Could not connect to the server. Make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      {/* ---------- LEFT VISUAL ---------- */}
      <section className="auth-visual">
        <button className="auth-back" onClick={onShowIndex}>
          ← Back to home
        </button>

        <div className="auth-brand">🌊 FloodPath</div>

        <div className="auth-message">
          <span className="auth-eyebrow">JOIN THE FLOODPATH COMMUNITY</span>

          <h1>
            Be prepared.<br />
            Help others stay safe.
          </h1>

          <p>
            Create an account to explore flood information, report affected
            areas and access safer-route planning features.
          </p>

          <div className="auth-feature">✓ Explore flood monitoring maps</div>
          <div className="auth-feature">✓ Submit flood reports</div>
          <div className="auth-feature">✓ Discover relief centres</div>
        </div>

        <p className="auth-footer">© FloodPath · Prototype</p>
      </section>

      {/* ---------- RIGHT FORM ---------- */}
      <section className="auth-form-side">
        <form
          className="auth-form register-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <span className="auth-small-label">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-description">
            Fill in your details to join FloodPath.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">Password</label>
          <div className="password-field">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {/* password strength meter */}
          {password && (
            <div className="strength">
              <div className="strength-bars">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="strength-bar"
                    style={{
                      background:
                        i <= strength.level ? strength.color : '#e8eef3'
                    }}
                  />
                ))}
              </div>
              <small style={{ color: strength.color }}>
                {strength.label}
              </small>
            </div>
          )}

          <label htmlFor="confirm-password">Confirm password</label>
          <div className="password-field">
            <input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <label className="auth-checkbox auth-terms">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            I agree to use FloodPath responsibly and understand it is a
            prototype for demonstration.
          </label>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create Account →'}
          </button>

          <p className="auth-switch">
            Already have an account?{' '}
            <button type="button" onClick={onShowLogin}>
              Sign in
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}

export default Register