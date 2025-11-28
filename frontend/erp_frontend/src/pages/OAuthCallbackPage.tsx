import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API_BASE = 'http://localhost:8080'

export function OAuthCallbackPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkOAuthUser = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/oauth/user`, {
          withCredentials: true
        })

        if (response.data.authenticated) {
          if (response.data.valid) {
            // Valid email - redirect to login page (blank, no email pre-filled)
            navigate('/login')
          } else {
            // Invalid email - redirect to error page
            navigate('/oauth/error')
          }
        } else {
          // Not authenticated - redirect to OAuth login
          window.location.href = `${API_BASE}/oauth2/authorization/google`
        }
      } catch (error) {
        console.error('OAuth check error:', error)
        // On error, try to redirect to OAuth login
        window.location.href = `${API_BASE}/oauth2/authorization/google`
      } finally {
        setLoading(false)
      }
    }

    checkOAuthUser()
  }, [navigate])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <div className="flex items-center gap-3">
          <span className="h-8 w-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
          <span className="text-sm tracking-wide text-slate-300">Verifying email...</span>
        </div>
      </div>
    )
  }

  return null
}

