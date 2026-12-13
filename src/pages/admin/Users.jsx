import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api/users'
const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-user-role': 'admin'
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadUsers() {
    try {
      const res = await fetch(API, { headers: ADMIN_HEADERS })
      const data = await res.json()
      if (res.ok) setUsers(data.users || [])
      else setError(data.message || 'Could not load users.')
    } catch (err) {
      console.error('Load users failed:', err)
      setError('Could not connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE', headers: ADMIN_HEADERS })
      if (res.ok) loadUsers()
      else alert('Failed to delete user.')
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

  async function toggleRole(id, currentRole) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    try {
      const res = await fetch(`${API}/${id}/role`, {
        method: 'PUT',
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ role: newRole })
      })
      if (res.ok) loadUsers()
      else alert('Failed to update role.')
    } catch (err) {
      console.error('Update role failed:', err)
    }
  }

  return (
    <section className="admin-card">
      <div className="admin-card-heading">
        <div>
          <h3>Registered Users ({users.length})</h3>
          <p>Manage user accounts and administrator privileges.</p>
        </div>
      </div>

      {error && <div className="admin-error" role="alert">⚠ {error}</div>}

      {loading ? (
        <div className="admin-loading">Loading users…</div>
      ) : users.length === 0 ? (
        <div className="admin-empty">
          <div className="admin-empty-icon">👥</div>
          <h4>No users found</h4>
          <p>Users will appear here once they register.</p>
        </div>
      ) : (
        <div className="fm-table-wrap">
          <table className="fm-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name || 'Unknown'}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`fm-badge ${u.role === 'admin' ? 'fm-sev-critical' : 'fm-status-open'}`}>
                      {u.role ? u.role.toUpperCase() : 'USER'}
                    </span>
                  </td>
                  <td className="fm-date">
                    {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="fm-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-ghost"
                      onClick={() => toggleRole(u.id, u.role)}
                    >
                      {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger"
                      onClick={() => handleDelete(u.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}