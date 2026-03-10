import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import type { UserRole } from '@/types'

async function getStats(role: UserRole, userId: string) {
  const supabase = await createClient()

  const [coursesRes, studentsRes] = await Promise.all([
    role === 'teacher'
      ? supabase.from('courses').select('id', { count: 'exact' }).eq('teacher_id', userId)
      : supabase.from('courses').select('id', { count: 'exact' }),
    supabase.from('students').select('id', { count: 'exact' }),
  ])

  return {
    total_courses: coursesRes.count ?? 0,
    total_students: studentsRes.count ?? 0,
  }
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('users')
    .select('full_name, role')
    .eq('id', user!.id)
    .single()

  const role = (profile?.role ?? 'teacher') as UserRole
  const stats = await getStats(role, user!.id)

  const roleLabels: Record<UserRole, string> = {
    teacher: 'Öğretmen',
    admin: 'Admin',
    accounting: 'Muhasebe',
  }

  const statCards = [
    {
      label: 'Toplam Kurs',
      value: stats.total_courses,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Toplam Öğrenci',
      value: stats.total_students,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'text-emerald-600 bg-emerald-50',
    },
  ]

  return (
    <>
      <Header
        title="Dashboard"
        subtitle={`Hoş geldiniz — ${profile?.full_name ?? ''} (${roleLabels[role]})`}
      />
      <div className="flex-1 p-6">
        {/* İstatistik Kartları */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {statCards.map((card) => (
            <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">{card.label}</p>
                <span className={`p-2 rounded-lg ${card.color}`}>{card.icon}</span>
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-3">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Hızlı Erişim */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Hızlı Erişim</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {(role === 'teacher' || role === 'admin') && (
              <>
                <a href="/courses/new" className="flex flex-col items-center gap-2 p-4 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition text-center">
                  <span className="text-indigo-600">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </span>
                  <span className="text-xs font-medium text-slate-700">Yeni Kurs</span>
                </a>
                <a href="/attendance" className="flex flex-col items-center gap-2 p-4 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition text-center">
                  <span className="text-emerald-600">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </span>
                  <span className="text-xs font-medium text-slate-700">Yoklama Al</span>
                </a>
              </>
            )}
            <a href="/reports" className="flex flex-col items-center gap-2 p-4 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50 transition text-center">
              <span className="text-violet-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </span>
              <span className="text-xs font-medium text-slate-700">Raporlar</span>
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
