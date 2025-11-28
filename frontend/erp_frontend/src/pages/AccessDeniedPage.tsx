import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export function AccessDeniedPage() {
  const navigate = useNavigate()

  useEffect(() => {
    // Redirect to home since authentication is removed
    navigate('/')
  }, [navigate])

  return null
}


