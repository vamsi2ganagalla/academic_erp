import { useNavigate } from 'react-router-dom'

const API_BASE = 'http://localhost:8080'

export function OAuthErrorPage() {
  const navigate = useNavigate()

  const handleLoginAgain = () => {
    // Redirect to Google OAuth login
    window.location.href = `${API_BASE}/oauth2/authorization/google`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-950 via-slate-950 to-slate-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-slate-950/80 border border-rose-700/70 rounded-3xl shadow-2xl shadow-rose-900/60 p-8 text-center">
        <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-rose-900/60 border border-rose-500/70 flex items-center justify-center">
          <span className="text-2xl text-rose-200">!</span>
        </div>
        <h1 className="text-2xl font-semibold text-rose-50 mb-2">Invalid Email</h1>
        <p className="text-sm text-rose-100/80 mb-6">
          Invalid mail does not belong to accounts or finance department.
        </p>

        <button
          onClick={handleLoginAgain}
          className="w-full rounded-full bg-rose-500 hover:bg-rose-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-md shadow-rose-900/70 transition-colors"
        >
          Login Again
        </button>
      </div>
    </div>
  )
}

