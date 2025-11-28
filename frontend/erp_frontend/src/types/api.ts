export interface UserInfo {
  status: 'LOGGED_IN' | 'NOT_LOGGED_IN'
  email?: string
  name?: string
  picture?: string
}

export interface Department {
  name: string
}

export interface Title {
  name: string
}

export interface Employee {
  employeeId: number
  firstName: string
  lastName: string
  email?: string
  department?: Department
  title?: Title
}

export interface SalaryDisburseRequest {
  employeeIds: number[]
  amount: number
  paymentDate: string
  description: string
  loggedInEmployeeId: number | null
}

export interface ApiResponseDTO {
  status: string
  message: string
}

export interface LoginRequest {
  employeeId: number
  email: string
}

export interface LoginResponse {
  status: string
  message: string
  employeeId: number | null
  employeeName: string | null
  email: string | null
}

export interface UpdateSalaryRequest {
  recordId: number
  employeeId: number
  loggedInEmployeeId: number
  amount: number
  description: string
  paymentDate: string
}

export interface DeleteSalaryRequest {
  recordId: number
  loggedInEmployeeId: number
}

export interface SalaryHistory {
  transactionId: number
  employeeName: string
  departmentName: string
  amount: number
  paymentDate: string
  description: string
}


