import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import type { ApiResponseDTO, UpdateSalaryRequest, DeleteSalaryRequest, SalaryHistory } from '../types/api'

const API_BASE = 'http://localhost:8080'

interface LoggedInEmployee {
  employeeId: number
  employeeName: string
  email: string
}

export function SalaryManagementPage() {
  const navigate = useNavigate()
  
  // Get logged-in employee from localStorage
  const loggedInEmployee: LoggedInEmployee | null = (() => {
    const stored = localStorage.getItem('loggedInEmployee')
    if (!stored) return null
    try {
      return JSON.parse(stored)
    } catch {
      return null
    }
  })()

  // Redirect if not logged in
  if (!loggedInEmployee) {
    navigate('/login')
    return null
  }

  // Delete Salary State
  const [deleteRecordId, setDeleteRecordId] = useState<string>('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Update Salary State
  const [updateRecordId, setUpdateRecordId] = useState<string>('')
  const [updateEmployeeId, setUpdateEmployeeId] = useState<string>('')
  const [updateAmount, setUpdateAmount] = useState<number>(0)
  const [updateDescription, setUpdateDescription] = useState<string>('')
  const [updatePaymentDate, setUpdatePaymentDate] = useState<string>('')
  const [updateLoading, setUpdateLoading] = useState(false)
  const [updateMessage, setUpdateMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Set today's date as default for payment date
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    setUpdatePaymentDate(today)
  }, [])

  // Salary History State
  const [historyEmployeeId, setHistoryEmployeeId] = useState<string>('')
  const [salaryHistory, setSalaryHistory] = useState<SalaryHistory[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyMessage, setHistoryMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault()
    setDeleteMessage(null)

    if (!deleteRecordId.trim()) {
      setDeleteMessage({ text: 'Please enter a record ID.', type: 'error' })
      return
    }

    const recordId = parseInt(deleteRecordId, 10)
    if (isNaN(recordId) || recordId <= 0) {
      setDeleteMessage({ text: 'Please enter a valid record ID.', type: 'error' })
      return
    }

    try {
      setDeleteLoading(true)
      const request: DeleteSalaryRequest = {
        recordId,
        loggedInEmployeeId: loggedInEmployee.employeeId
      }

      const response = await axios.post<ApiResponseDTO>(`${API_BASE}/api/salary/delete`, request)

      const ok = response.data.status === 'SUCCESS'
      setDeleteMessage({
        text: response.data.message || (ok ? 'Salary record deleted successfully.' : 'Deletion failed.'),
        type: ok ? 'success' : 'error'
      })

      if (ok) {
        setDeleteRecordId('')
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Something went wrong while deleting salary record.'
      setDeleteMessage({ text: errorMessage, type: 'error' })
      console.error('Delete error:', err)
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdateMessage(null)

    if (!updateRecordId.trim() || !updateEmployeeId.trim()) {
      setUpdateMessage({ text: 'Please enter both Record ID and Employee ID.', type: 'error' })
      return
    }

    const recordId = parseInt(updateRecordId, 10)
    const employeeId = parseInt(updateEmployeeId, 10)

    if (isNaN(recordId) || recordId <= 0) {
      setUpdateMessage({ text: 'Please enter a valid record ID.', type: 'error' })
      return
    }

    if (isNaN(employeeId) || employeeId <= 0) {
      setUpdateMessage({ text: 'Please enter a valid employee ID.', type: 'error' })
      return
    }

    if (!updatePaymentDate) {
      setUpdateMessage({ text: 'Please enter a payment date.', type: 'error' })
      return
    }

    if (updateAmount <= 0) {
      setUpdateMessage({ text: 'Please enter a valid amount greater than 0.', type: 'error' })
      return
    }

    try {
      setUpdateLoading(true)
      const request: UpdateSalaryRequest = {
        recordId,
        employeeId,
        loggedInEmployeeId: loggedInEmployee.employeeId,
        amount: updateAmount,
        description: updateDescription || 'Monthly Salary',
        paymentDate: updatePaymentDate
      }

      const response = await axios.put<ApiResponseDTO>(`${API_BASE}/api/salary/update`, request)

      const ok = response.data.status === 'SUCCESS'
      setUpdateMessage({
        text: response.data.message || (ok ? 'Salary record updated successfully.' : 'Update failed.'),
        type: ok ? 'success' : 'error'
      })

      if (ok) {
        // Clear form but keep today's date
        const today = new Date().toISOString().slice(0, 10)
        setUpdateRecordId('')
        setUpdateEmployeeId('')
        setUpdateAmount(0)
        setUpdateDescription('')
        setUpdatePaymentDate(today)
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Something went wrong while updating salary record.'
      setUpdateMessage({ text: errorMessage, type: 'error' })
      console.error('Update error:', err)
    } finally {
      setUpdateLoading(false)
    }
  }

  const handleGetHistory = async (e: React.FormEvent) => {
    e.preventDefault()
    setHistoryMessage(null)

    if (!historyEmployeeId.trim()) {
      setHistoryMessage({ text: 'Please enter an employee ID.', type: 'error' })
      return
    }

    const employeeId = parseInt(historyEmployeeId, 10)
    if (isNaN(employeeId) || employeeId <= 0) {
      setHistoryMessage({ text: 'Please enter a valid employee ID.', type: 'error' })
      return
    }

    try {
      setHistoryLoading(true)
      const response = await axios.get<SalaryHistory[]>(`${API_BASE}/api/salary/history/${employeeId}`)

      if (response.data && response.data.length > 0) {
        setSalaryHistory(response.data)
        setHistoryMessage({ text: `Found ${response.data.length} salary record(s).`, type: 'success' })
      } else {
        setSalaryHistory([])
        setHistoryMessage({ text: 'No salary records found for this employee.', type: 'error' })
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Something went wrong while fetching salary history.'
      setHistoryMessage({ text: errorMessage, type: 'error' })
      setSalaryHistory([])
      console.error('History error:', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-[0.25em] text-sky-400/80">
              Academic ERP
            </span>
            <span className="text-lg font-semibold text-slate-50">Salary Management</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/accounts')}
              className="rounded-full border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 transition-colors"
            >
              Back to Disbursement
            </button>
            {loggedInEmployee && (
              <div className="flex items-center gap-4">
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
        </div>
      </header>

      <main className="flex-1 py-6 md:py-10 px-3 md:px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Delete Salary Section */}
          <section className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-xl">
            <h2 className="text-lg md:text-xl font-semibold text-slate-50 mb-4">Delete Salary Record</h2>
            <p className="text-xs md:text-sm text-slate-400 mb-4">
              Enter the record ID (from employee_salary table) to delete a salary record. You cannot delete your own records.
            </p>

            <form onSubmit={handleDelete} className="space-y-4">
              <div>
                <label htmlFor="deleteRecordId" className="block text-xs font-medium text-slate-400 mb-2">
                  Record ID
                </label>
                <input
                  id="deleteRecordId"
                  type="number"
                  value={deleteRecordId}
                  onChange={(e) => setDeleteRecordId(e.target.value)}
                  placeholder="Enter record ID"
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  required
                  disabled={deleteLoading}
                />
              </div>

              {deleteMessage && (
                <div
                  className={`rounded-xl border px-3 py-2 text-xs md:text-sm ${
                    deleteMessage.type === 'success'
                      ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-100'
                      : 'border-rose-400/70 bg-rose-950/40 text-rose-100'
                  }`}
                >
                  {deleteMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={deleteLoading}
                className="w-full rounded-full bg-rose-500 hover:bg-rose-400 disabled:bg-rose-700/60 text-white px-5 py-3 text-sm font-semibold shadow-lg transition-colors disabled:cursor-not-allowed"
              >
                {deleteLoading ? 'Deleting...' : 'Delete Salary Record'}
              </button>
            </form>
          </section>

          {/* Update Salary Section */}
          <section className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-xl">
            <h2 className="text-lg md:text-xl font-semibold text-slate-50 mb-4">Modify Salary Record</h2>
            <p className="text-xs md:text-sm text-slate-400 mb-4">
              Enter record ID and employee ID. If both match, you can modify the salary details. You cannot modify your own records.
            </p>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="updateRecordId" className="block text-xs font-medium text-slate-400 mb-2">
                    Record ID
                  </label>
                  <input
                    id="updateRecordId"
                    type="number"
                    value={updateRecordId}
                    onChange={(e) => setUpdateRecordId(e.target.value)}
                    placeholder="Enter record ID"
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    required
                    disabled={updateLoading}
                  />
                </div>

                <div>
                  <label htmlFor="updateEmployeeId" className="block text-xs font-medium text-slate-400 mb-2">
                    Employee ID
                  </label>
                  <input
                    id="updateEmployeeId"
                    type="number"
                    value={updateEmployeeId}
                    onChange={(e) => setUpdateEmployeeId(e.target.value)}
                    placeholder="Enter employee ID"
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    required
                    disabled={updateLoading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="updateAmount" className="block text-xs font-medium text-slate-400 mb-2">
                    Amount
                  </label>
                  <input
                    id="updateAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={updateAmount || ''}
                    onChange={(e) => setUpdateAmount(Number(e.target.value))}
                    placeholder="Enter amount"
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    required
                    disabled={updateLoading}
                  />
                </div>

                <div>
                  <label htmlFor="updatePaymentDate" className="block text-xs font-medium text-slate-400 mb-2">
                    Payment Date
                  </label>
                  <input
                    id="updatePaymentDate"
                    type="date"
                    value={updatePaymentDate}
                    onChange={(e) => setUpdatePaymentDate(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    required
                    disabled={updateLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="updateDescription" className="block text-xs font-medium text-slate-400 mb-2">
                  Description
                </label>
                <input
                  id="updateDescription"
                  type="text"
                  value={updateDescription}
                  onChange={(e) => setUpdateDescription(e.target.value)}
                  placeholder="Enter description"
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  disabled={updateLoading}
                />
              </div>

              {updateMessage && (
                <div
                  className={`rounded-xl border px-3 py-2 text-xs md:text-sm ${
                    updateMessage.type === 'success'
                      ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-100'
                      : 'border-rose-400/70 bg-rose-950/40 text-rose-100'
                  }`}
                >
                  {updateMessage.text}
                </div>
              )}

              <button
                type="submit"
                disabled={updateLoading}
                className="w-full rounded-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-700/60 text-white px-5 py-3 text-sm font-semibold shadow-lg transition-colors disabled:cursor-not-allowed"
              >
                {updateLoading ? 'Updating...' : 'Update Salary Record'}
              </button>
            </form>
          </section>

          {/* Salary History Section */}
          <section className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-xl">
            <h2 className="text-lg md:text-xl font-semibold text-slate-50 mb-4">Salary History</h2>
            <p className="text-xs md:text-sm text-slate-400 mb-4">
              Enter employee ID to view all salary records for that employee.
            </p>

            <form onSubmit={handleGetHistory} className="space-y-4 mb-6">
              <div>
                <label htmlFor="historyEmployeeId" className="block text-xs font-medium text-slate-400 mb-2">
                  Employee ID
                </label>
                <div className="flex gap-3">
                  <input
                    id="historyEmployeeId"
                    type="number"
                    value={historyEmployeeId}
                    onChange={(e) => setHistoryEmployeeId(e.target.value)}
                    placeholder="Enter employee ID"
                    className="flex-1 px-4 py-3 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    required
                    disabled={historyLoading}
                  />
                  <button
                    type="submit"
                    disabled={historyLoading}
                    className="rounded-full bg-sky-500 hover:bg-sky-400 disabled:bg-sky-700/60 text-white px-6 py-3 text-sm font-semibold shadow-lg transition-colors disabled:cursor-not-allowed"
                  >
                    {historyLoading ? 'Loading...' : 'Get History'}
                  </button>
                </div>
              </div>

              {historyMessage && (
                <div
                  className={`rounded-xl border px-3 py-2 text-xs md:text-sm ${
                    historyMessage.type === 'success'
                      ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-100'
                      : 'border-rose-400/70 bg-rose-950/40 text-rose-100'
                  }`}
                >
                  {historyMessage.text}
                </div>
              )}
            </form>

            {salaryHistory.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs md:text-sm text-slate-200">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wide text-[11px]">
                    <tr>
                      <th className="px-4 py-2 text-left">Record ID</th>
                      <th className="px-4 py-2 text-left">Employee</th>
                      <th className="px-4 py-2 text-left">Department</th>
                      <th className="px-4 py-2 text-left">Amount</th>
                      <th className="px-4 py-2 text-left">Payment Date</th>
                      <th className="px-4 py-2 text-left">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salaryHistory.map((record, idx) => {
                      const stripe = idx % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900/70'
                      return (
                        <tr key={record.transactionId} className={`${stripe} hover:bg-slate-800/80 transition-colors`}>
                          <td className="px-4 py-2">{record.transactionId}</td>
                          <td className="px-4 py-2 font-medium">{record.employeeName}</td>
                          <td className="px-4 py-2 text-slate-300">{record.departmentName}</td>
                          <td className="px-4 py-2 text-slate-300">₹{record.amount.toLocaleString()}</td>
                          <td className="px-4 py-2 text-slate-300">{record.paymentDate}</td>
                          <td className="px-4 py-2 text-slate-300">{record.description}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

