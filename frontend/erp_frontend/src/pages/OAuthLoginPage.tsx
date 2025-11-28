import { useEffect } from 'react'

const API_BASE = 'http://localhost:8080'

export function OAuthLoginPage() {
  useEffect(() => {
    // Redirect to Google OAuth login
    window.location.href = `${API_BASE}/oauth2/authorization/google`
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <div className="flex items-center gap-3">
        <span className="h-8 w-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
        <span className="text-sm tracking-wide text-slate-300">Redirecting to Google...</span>
      </div>
    </div>
  )
}

