import { useState } from 'react'

export default function Alerts() {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })

  async function handleSendAlert(e) {
    e.preventDefault()
    if (!message.trim()) return

    setSending(true)
    setStatus({ type: '', text: '' })

    try {
      const res = await fetch('http://localhost:5000/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.message || 'Failed to send alert')

      setStatus({ type: 'success', text: data.message })
      setMessage('') // Clear the text box
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="admin-card" style={{ maxWidth: '700px' }}>
      <div className="admin-card-heading">
        <div>
          <h3>Broadcast Emergency Alert</h3>
          <p>Send an urgent email warning to all registered users.</p>
        </div>
      </div>

      {status.text && (
        <div className={status.type === 'success' ? 'admin-success' : 'admin-error'} style={{ marginBottom: '15px' }}>
          {status.type === 'success' ? '✓' : '⚠'} {status.text}
        </div>
      )}

      <form onSubmit={handleSendAlert}>
        <label className="fm-label">Alert Message *</label>
        <textarea
          className="fm-input fm-textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g. URGENT: Severe flooding reported near Sector 4. Avoid the area and seek higher ground immediately."
          rows={6}
          required
        />
        
        <button
          type="submit"
          className="admin-btn admin-btn-danger fm-submit"
          style={{ marginTop: '15px', background: '#b02a2a', color: 'white' }}
          disabled={sending}
        >
          {sending ? 'Sending Alerts…' : '🚨 Send Emergency Email to All Users'}
        </button>
      </form>
    </section>
  )
}