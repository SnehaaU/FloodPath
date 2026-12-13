import { useState } from 'react'
import './App.css'

import Index from './pages/Index'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminLogin from './pages/AdminLogin'

import DashboardLayout from './components/DashboardLayout'
import Dashboard from './pages/Dashboard'
import FloodMapPage from './pages/FloodMapPage'
import SubmitReport from './pages/SubmitReport'
import Routes from './pages/Routes'
import Shelters from './pages/Shelters'

import AdminLayout from './components/AdminLayout'
import AdminOverview from './pages/admin/AdminOverview'
import FloodManagement from './pages/admin/FloodManagement'
import VerifyReports from './pages/admin/VerifyReports'
import ReliefCentres from './pages/admin/ReliefCentres'
import Alerts from './pages/admin/Alerts'
// --- ADDED USERS IMPORT ---
import Users from './pages/admin/Users'

function App() {
  const [view, setView] = useState('index')
  const [page, setPage] = useState('dashboard')

  const [userEmail, setUserEmail] = useState('')
  const [userName, setUserName] = useState('')
  const [userRole, setUserRole] = useState('user')

  const isLoggedIn = view === 'app'

  /* ---------- LOGGED OUT ---------- */

  if (view === 'login') {
    return (
      <Login
        onLogin={(email, name, role) => {
          setUserEmail(email)
          setUserName(name || '')
          setUserRole(role || 'user')
          setPage('dashboard')
          setView('app')
        }}
        onShowRegister={() => setView('register')}
        onShowIndex={() => setView('index')}
        onShowAdminLogin={() => setView('admin-login')}
      />
    )
  }

  if (view === 'admin-login') {
    return (
      <AdminLogin
        onAdminLogin={(email, name) => {
          setUserEmail(email)
          setUserName(name || '')
          setUserRole('admin')
          setPage('overview')
          setView('app')
        }}
        onShowUserLogin={() => setView('login')}
        onShowIndex={() => setView('index')}
      />
    )
  }

  if (view === 'register') {
    return (
      <Register
        onRegister={({ name, email }) => {
          alert(
            `Welcome, ${name}! Your account has been created. You can now sign in with ${email}.`
          )
          setView('login')
        }}
        onShowLogin={() => setView('login')}
        onShowIndex={() => setView('index')}
      />
    )
  }

  /* ---------- LOGGED IN ---------- */

  if (isLoggedIn) {
    if (userRole === 'admin') {
      const adminPages = {
        overview: <AdminOverview onGoTo={setPage} userRole={userRole} />,
        floods:   <FloodManagement />,
        verify:   <VerifyReports />,
        relief:   <ReliefCentres />,
        alerts:   <Alerts />,
        // --- ADDED USERS PAGE ---
        users:    <Users />
      }

      return (
        <AdminLayout
          page={page}
          onNavigate={setPage}
          userName={userName}
          userEmail={userEmail}
          onSignOut={() => {
            setUserEmail('')
            setUserName('')
            setUserRole('user')
            setPage('overview')
            setView('index')
          }}
        >
          {adminPages[page] || adminPages.overview}
        </AdminLayout>
      )
    }

    // --- USER PAGES ---
    const pages = {
      dashboard: <Dashboard userName={userName} onGoTo={setPage} />,
      map:       <FloodMapPage />,
      submit:    <SubmitReport userEmail={userEmail} />,
      routes:    <Routes />,
      shelters:  <Shelters />
    }

    return (
      <DashboardLayout
        page={page}
        onNavigate={setPage}
        userName={userName}
        userEmail={userEmail}
        userRole={userRole}
        onSignOut={() => {
          setUserEmail('')
          setUserName('')
          setUserRole('user')
          setPage('dashboard')
          setView('index')
        }}
      >
        {pages[page] || pages.dashboard}
      </DashboardLayout>
    )
  }

  return (
    <Index
      userName={userName}
      onShowLogin={() => setView('login')}
      onShowRegister={() => setView('register')}
      onEnterDashboard={() => setView('app')}
    />
  )
}

export default App