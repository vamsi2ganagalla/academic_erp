import { useNavigate } from 'react-router-dom'

const API_BASE = 'http://localhost:8080'

export function WelcomePage() {
  const navigate = useNavigate()

  const handleGoogleLogin = () => {
    // Redirect to Google OAuth login with account selection
    window.location.href = `${API_BASE}/oauth2/authorization/google`
  }

  const handleGoToAccounts = () => {
    navigate('/accounts')
  }

  // Check if user is logged in (for /welcome route after login)
  const loggedInEmployee = localStorage.getItem('loggedInEmployee')

  // If logged in, show the accounts dashboard welcome
  if (loggedInEmployee) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4">
        <div className="max-w-xl w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl shadow-2xl shadow-sky-500/20 backdrop-blur-lg p-8 md:p-10">
          <div className="mb-6">
            <p className="inline-flex items-center rounded-full bg-slate-800/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-sky-300/90">
              Academic ERP &middot; Accounts Portal
            </p>
          </div>

          <h1 className="text-3xl md:text-4xl font-semibold text-white tracking-tight mb-3">
            Welcome, Accounts Team
          </h1>
          <p className="text-sm md:text-base text-slate-300/90 mb-8 leading-relaxed">
            Manage salary updates and disbursement for employees.
          </p>

          <button
            onClick={handleGoToAccounts}
            className="group inline-flex items-center gap-3 rounded-full bg-sky-500 hover:bg-sky-400 text-white px-5 py-3 text-sm font-semibold shadow-lg shadow-slate-900/40 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition-all duration-150"
          >
            <span>Go to Accounts Dashboard</span>
          </button>
        </div>
      </div>
    )
  }

  // If not logged in, show Google login welcome page
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl shadow-2xl shadow-sky-500/20 backdrop-blur-lg p-8 md:p-10">
        <div className="mb-6">
          <p className="inline-flex items-center rounded-full bg-slate-800/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-sky-300/90">
            Academic ERP &middot; Accounts Portal
          </p>
        </div>

        <h1 className="text-3xl md:text-4xl font-semibold text-white tracking-tight mb-3">
          Welcome, Accounts Team
        </h1>
        <p className="text-sm md:text-base text-slate-300/90 mb-8 leading-relaxed">
          Login through Google mail to access the Accounts Dashboard.
        </p>

        <button
          onClick={handleGoogleLogin}
          className="group inline-flex items-center gap-3 rounded-full bg-white text-slate-900 px-5 py-3 text-sm font-semibold shadow-lg shadow-slate-900/40 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition-all duration-150"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="h-5 w-5"
          />
          <span>Login through Google mail</span>
        </button>
      </div>
    </div>
  )
}


