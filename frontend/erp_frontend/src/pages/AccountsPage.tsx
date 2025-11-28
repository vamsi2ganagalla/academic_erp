import { useEffect, useState, useMemo } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import type { ApiResponseDTO, Employee, SalaryDisburseRequest } from '../types/api'

const API_BASE = 'http://localhost:8080'

interface LoggedInEmployee {
  employeeId: number
  employeeName: string
  email: string
}

export function AccountsPage() {
  const navigate = useNavigate()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [amount, setAmount] = useState<number>(50000)
  const [paymentDate, setPaymentDate] = useState<string>('')
  const [description, setDescription] = useState<string>('Monthly Salary')
  const [loading, setLoading] = useState<boolean>(true)
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Get logged-in employee from localStorage
  const loggedInEmployee: LoggedInEmployee | null = useMemo(() => {
    const stored = localStorage.getItem('loggedInEmployee')
    if (!stored) return null
    try {
      return JSON.parse(stored)
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    // Redirect to login if not logged in
    if (!loggedInEmployee) {
      navigate('/login')
      return
    }
  }, [loggedInEmployee, navigate])

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    setPaymentDate(today)
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const empRes = await axios.get<Employee[]>(`${API_BASE}/api/employees`)
        setEmployees(empRes.data)
      } catch (e) {
        console.error('Error fetching data:', e)
        setMessage({ text: 'Failed to load employees.', type: 'error' })
      } finally {
        setLoading(false)
      }
    }

    if (loggedInEmployee) {
      fetchData()
    }
  }, [loggedInEmployee])

  const handleToggleEmployee = (id: number) => {
    // Prevent selecting yourself
    if (loggedInEmployee && id === loggedInEmployee.employeeId) {
      setMessage({ text: 'You cannot disburse salary to yourself.', type: 'error' })
      return
    }
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0).sort((a, b) => a - b),
    )
  }

  const handleSelectAll = () => {
    if (!loggedInEmployee) return
    
    // Get all employees except the logged-in one
    const selectableIds = employees
      .filter(emp => emp.employeeId !== loggedInEmployee.employeeId)
      .map((e) => e.employeeId)
    
    if (selectedIds.length === selectableIds.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(selectableIds)
    }
  }

  const handleDisburse = async () => {
    if (!loggedInEmployee) {
      setMessage({ text: 'You must be logged in to disburse salary.', type: 'error' })
      navigate('/login')
      return
    }

    if (!paymentDate) {
      setMessage({ text: 'Please choose a payment date.', type: 'error' })
      return
    }
    if (selectedIds.length === 0) {
      setMessage({ text: 'Please select at least one employee.', type: 'error' })
      return
    }

    // Double-check: prevent self-disbursement
    if (selectedIds.includes(loggedInEmployee.employeeId)) {
      setMessage({ text: 'You cannot disburse salary to yourself.', type: 'error' })
      return
    }

    const req: SalaryDisburseRequest = {
      employeeIds: selectedIds,
      amount,
      paymentDate,
      description,
      loggedInEmployeeId: loggedInEmployee.employeeId,
    }

    try {
      setSubmitting(true)
      const res = await axios.post<ApiResponseDTO>(`${API_BASE}/api/salary/disburse`, req)

      const ok = res.data.status === 'SUCCESS'
      setMessage({
        text: res.data.message ?? (ok ? 'Salary disbursed.' : 'Request failed.'),
        type: ok ? 'success' : 'error',
      })
      if (ok) {
        setSelectedIds([])
      }
    } catch (e: any) {
      // Show the actual error message from the backend if available
      const errorMessage = e.response?.data?.message || e.message || 'Something went wrong while disbursing salary.'
      setMessage({ text: errorMessage, type: 'error' })
      console.error('Salary disbursement error:', e)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <div className="flex items-center gap-3">
          <span className="h-8 w-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
          <span className="text-sm tracking-wide text-slate-300">Loading accounts dashboard…</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-[0.25em] text-sky-400/80">
              Academic ERP
            </span>
            <span className="text-lg font-semibold text-slate-50">Accounts · Salary Desk</span>
          </div>
          {loggedInEmployee && (
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/salary-management')}
                className="rounded-full border border-sky-600 bg-sky-500/20 hover:bg-sky-500/30 px-3 py-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 transition-colors"
              >
                Modify Employee Details
              </button>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-50">{loggedInEmployee.employeeName}</p>
                <p className="text-xs text-slate-400">{loggedInEmployee.email}</p>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem('loggedInEmployee')
                  navigate('/login')
                }}
                className="rounded-full border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 py-6 md:py-10 px-3 md:px-4">
        <div className="max-w-6xl mx-auto space-y-4 md:space-y-6">
          <section className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-xl shadow-sky-900/30">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div>
                <h2 className="text-lg md:text-xl font-semibold text-slate-50">
                  Disburse Salary
                </h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">
                  Select one or more employees below to disburse salary. You cannot disburse salary to yourself.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-xs md:text-sm">
                <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-700/80 rounded-full px-3 py-2">
                  <span className="text-slate-400">Amount</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-24 bg-transparent border-none text-slate-50 focus:outline-none focus:ring-0 text-right"
                  />
                </div>
                <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-700/80 rounded-full px-3 py-2">
                  <span className="text-slate-400">Date</span>
                  <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="bg-transparent border-none text-slate-50 focus:outline-none focus:ring-0 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-700/80 rounded-full px-3 py-2 max-w-xs">
                  <span className="text-slate-400">Desc</span>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="flex-1 bg-transparent border-none text-slate-50 focus:outline-none focus:ring-0 text-xs"
                  />
                </div>
                <button
                  onClick={handleDisburse}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-700/60 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-sky-700/40 transition-colors"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-950" />
                  {submitting ? 'Processing…' : 'Disburse Selected'}
                </button>
              </div>
            </div>

            {message && (
              <div
                className={`mt-4 rounded-xl border px-3 py-2 text-xs md:text-sm ${
                  message.type === 'success'
                    ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-100'
                    : 'border-rose-400/70 bg-rose-950/40 text-rose-100'
                }`}
              >
                {message.text}
              </div>
            )}
          </section>

          <section className="bg-slate-950/60 border border-slate-800/80 rounded-2xl shadow-xl shadow-black/50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-slate-50">
                  Employees ({employees.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Toggle the checkbox to include employees in the current disbursement batch.
                </p>
              </div>
              <button
                onClick={handleSelectAll}
                className="text-[11px] font-medium text-sky-300 hover:text-sky-200"
              >
                {selectedIds.length === employees.length ? 'Clear selection' : 'Select all'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-xs md:text-sm text-slate-200">
                <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wide text-[11px]">
                  <tr>
                    <th className="px-4 py-2 text-left">
                      <span className="sr-only">Select</span>
                    </th>
                    <th className="px-4 py-2 text-left">Employee</th>
                    <th className="px-4 py-2 text-left">Department</th>
                    <th className="px-4 py-2 text-left">Title</th>
                    <th className="px-4 py-2 text-left">ID</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp, idx) => {
                    const selected = selectedIds.includes(emp.employeeId)
                    const stripe = idx % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900/70'

                    return (
                      <tr
                        key={emp.employeeId}
                        className={`${stripe} ${
                          selected ? 'bg-sky-900/40' : ''
                        } hover:bg-slate-800/80 transition-colors`}
                      >
                        <td className="px-4 py-2">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => handleToggleEmployee(emp.employeeId)}
                            disabled={loggedInEmployee !== null && emp.employeeId === loggedInEmployee.employeeId}
                            className="h-4 w-4 rounded border-slate-600 text-sky-400 focus:ring-sky-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            title={loggedInEmployee !== null && emp.employeeId === loggedInEmployee.employeeId ? "You cannot disburse salary to yourself" : ""}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {emp.firstName} {emp.lastName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-slate-300">
                          {emp.department?.name ?? '—'}
                        </td>
                        <td className="px-4 py-2 text-slate-300">{emp.title?.name ?? '—'}</td>
                        <td className="px-4 py-2 text-slate-400">{emp.employeeId}</td>
                      </tr>
                    )
                  })}
                  {employees.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-6 text-center text-slate-500 text-xs md:text-sm"
                      >
                        No employees found. Ensure the database is seeded correctly.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}


