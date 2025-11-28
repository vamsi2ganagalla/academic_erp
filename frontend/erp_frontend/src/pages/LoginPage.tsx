import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import type { LoginRequest, LoginResponse } from '../types/api'

const API_BASE = 'http://localhost:8080'

export function LoginPage() {
  const [employeeId, setEmployeeId] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)

  const navigate = useNavigate()

  const handleGoBack = () => {
    // Redirect back to Google OAuth to select different email
    window.location.href = `${API_BASE}/oauth2/authorization/google`
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!employeeId || !email.trim()) {
      setError('Please enter both Employee ID and Email')
      return
    }

    const employeeIdNum = parseInt(employeeId, 10)
    if (isNaN(employeeIdNum) || employeeIdNum <= 0) {
      setError('Please enter a valid Employee ID')
      return
    }

    try {
      setLoading(true)
      const request: LoginRequest = {
        employeeId: employeeIdNum,
        email: email.trim()
      }

      const response = await axios.post<LoginResponse>(`${API_BASE}/api/login`, request)

      if (response.data.status === 'SUCCESS') {
        // Store logged-in employee info in localStorage
        localStorage.setItem('loggedInEmployee', JSON.stringify({
          employeeId: response.data.employeeId,
          employeeName: response.data.employeeName,
          email: response.data.email
        }))
        // Navigate to welcome page
        navigate('/welcome')
      } else {
        setError(response.data.message || 'Invalid login credentials')
      }
    } catch (err: any) {
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError('These details do not belong to an accounts employee. Invalid details.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl shadow-2xl shadow-sky-500/20 backdrop-blur-lg p-8 md:p-10">
        <div className="mb-6">
          <p className="inline-flex items-center rounded-full bg-slate-800/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-sky-300/90">
            Academic ERP &middot; Accounts Portal
          </p>
        </div>

        <h1 className="text-3xl md:text-4xl font-semibold text-white tracking-tight mb-3">
          Login
        </h1>
        <p className="text-sm md:text-base text-slate-300/90 mb-8 leading-relaxed">
          Enter your Employee ID and Email to access the Accounts Dashboard.
        </p>

        <div className="mb-4">
          <button
            type="button"
            onClick={handleGoBack}
            className="text-sm text-slate-400 hover:text-slate-300 flex items-center gap-2 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Go back to select email
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="employeeId" className="block text-xs font-medium text-slate-400 mb-2">
              Employee ID
            </label>
            <input
              id="employeeId"
              type="number"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="Enter Employee ID"
              className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-400 mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-400/70 bg-rose-950/40 text-rose-100 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-3 rounded-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-700/60 text-white px-5 py-3 text-sm font-semibold shadow-lg shadow-slate-900/40 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition-all duration-150 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Logging in...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

