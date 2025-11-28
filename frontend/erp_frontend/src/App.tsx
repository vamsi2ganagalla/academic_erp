import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { OAuthCallbackPage } from './pages/OAuthCallbackPage'
import { OAuthErrorPage } from './pages/OAuthErrorPage'
import { LoginPage } from './pages/LoginPage'
import { WelcomePage } from './pages/WelcomePage'
import { AccountsPage } from './pages/AccountsPage'
import { SalaryManagementPage } from './pages/SalaryManagementPage'
import { AccessDeniedPage } from './pages/AccessDeniedPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
        <Route path="/oauth/error" element={<OAuthErrorPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/accounts" element={<AccountsPage />} />
        <Route path="/salary-management" element={<SalaryManagementPage />} />
        <Route path="/access-denied" element={<AccessDeniedPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
