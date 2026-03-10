export type UserRole = 'teacher' | 'admin' | 'accounting'

export type AttendanceStatus = 'present' | 'absent' | 'excused' | 'holiday'

export type PaymentType = 'cash' | 'bank_transfer' | 'credit_card' | 'other'

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  created_at: string
  is_active: boolean
}

export interface Course {
  id: string
  teacher_id: string
  title: string
  description?: string
  start_date: string
  end_date: string
  day_of_week: number // 0=Pazar, 1=Pazartesi, ..., 6=Cumartesi
  time_slot: string // "09:00-10:00"
  capacity: number
  price_per_session: number
  created_at: string
  teacher?: User
}

export interface Student {
  id: string
  full_name: string
  email?: string
  phone?: string
  parent_name?: string
  parent_phone?: string
  birth_date?: string
  created_at: string
}

export interface CourseStudent {
  id: string
  course_id: string
  student_id: string
  enrollment_date: string
  is_active: boolean
  student?: Student
  course?: Course
}

export interface Week {
  id: string
  course_id: string
  week_number: number
  date: string
  is_makeup: boolean
  original_week_id?: string
  notes?: string
}

export interface Attendance {
  id: string
  week_id: string
  student_id: string
  status: AttendanceStatus
  note?: string
  recorded_by: string
  recorded_at: string
  student?: Student
}

export interface Payment {
  id: string
  student_id: string
  course_id: string
  amount: number
  payment_date: string
  payment_type: PaymentType
  receipt_number?: string
  notes?: string
  created_by: string
  student?: Student
  course?: Course
}

// Dashboard istatistikleri
export interface DashboardStats {
  total_courses: number
  total_students: number
  total_revenue: number
  attendance_rate: number
}
