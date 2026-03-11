import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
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
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('users').select('full_name, role').eq('id', user!.id).single()

  const role = (profile?.role ?? 'teacher') as UserRole
  const stats = await getStats(role, user!.id)

  const roleLabels: Record<UserRole, string> = {
    teacher: 'Öğretmen',
    admin: 'Admin',
    accounting: 'Muhasebe',
  }

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Günaydın'
    if (hour < 18) return 'İyi günler'
    return 'İyi akşamlar'
  }

  return (
    <>
      <Header
        title="Dashboard"
        subtitle={`${profile?.full_name ?? ''} · ${roleLabels[role]}`}
      />
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8 space-y-8 max-w-6xl">

          {/* ======== HERO BANNER ======== */}
          <div className="relative overflow-hidden rounded-2xl animate-scale-in">
            {/* Animated gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.45_0.22_264)] via-[oklch(0.40_0.20_280)] to-[oklch(0.35_0.18_290)] animate-gradient-shift" />

            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/[0.04] rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-1/4 w-40 h-40 bg-white/[0.03] rounded-full translate-y-1/2" />
            <div className="absolute top-1/2 right-1/4 w-24 h-24 bg-white/[0.05] rounded-full" />

            {/* Dot pattern overlay */}
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

            {/* Content */}
            <div className="relative z-10 p-8 text-white">
              <div className="flex items-center gap-2 mb-3">
                <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-xs font-medium">
                  {roleLabels[role]}
                </div>
              </div>
              <p className="text-base font-medium text-white/60 mb-1">{greeting()}</p>
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight mb-2">{profile?.full_name ?? 'Kullanıcı'}</h2>
              <p className="text-sm text-white/50 max-w-md">
                Bugün kurslarınızı yönetin, yoklama alın ve öğrenci takibinizi sürdürün.
              </p>
            </div>
          </div>

          {/* ======== STATS GRID ======== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {/* Toplam Kurs */}
            <div className="animate-slide-up delay-100 opacity-0">
              <Card className="card-hover group relative overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-5">
                    <div className="relative">
                      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[oklch(0.49_0.24_264)] to-[oklch(0.40_0.20_280)] shadow-lg shadow-[oklch(0.49_0.24_264_/_0.25)] group-hover:shadow-[oklch(0.49_0.24_264_/_0.4)] transition-shadow">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-card animate-pulse" />
                    </div>
                    <span className="text-[10px] tracking-wider uppercase text-muted-foreground font-semibold bg-muted/60 px-2.5 py-1 rounded-full">Aktif</span>
                  </div>
                  <p className="text-4xl font-extrabold tracking-tight text-foreground animate-count-up">{stats.total_courses}</p>
                  <p className="text-sm text-muted-foreground mt-1.5 font-medium">Toplam Kurs</p>
                </CardContent>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </Card>
            </div>

            {/* Toplam Öğrenci */}
            <div className="animate-slide-up delay-200 opacity-0">
              <Card className="card-hover group relative overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-5">
                    <div className="relative">
                      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25 group-hover:shadow-emerald-500/40 transition-shadow">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                    </div>
                    <span className="text-[10px] tracking-wider uppercase text-muted-foreground font-semibold bg-muted/60 px-2.5 py-1 rounded-full">Kayıtlı</span>
                  </div>
                  <p className="text-4xl font-extrabold tracking-tight text-foreground animate-count-up">{stats.total_students}</p>
                  <p className="text-sm text-muted-foreground mt-1.5 font-medium">Toplam Öğrenci</p>
                </CardContent>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-emerald-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </Card>
            </div>

            {/* Bu Hafta */}
            <div className="animate-slide-up delay-300 opacity-0">
              <Card className="card-hover group relative overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-5">
                    <div className="relative">
                      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25 group-hover:shadow-violet-500/40 transition-shadow">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>
                    <span className="text-[10px] tracking-wider uppercase text-muted-foreground font-semibold bg-muted/60 px-2.5 py-1 rounded-full">Hafta</span>
                  </div>
                  <p className="text-4xl font-extrabold tracking-tight text-foreground animate-count-up">—</p>
                  <p className="text-sm text-muted-foreground mt-1.5 font-medium">Bu Hafta Ders</p>
                </CardContent>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </Card>
            </div>
          </div>

          {/* ======== QUICK ACTIONS ======== */}
          <div className="animate-slide-up delay-400 opacity-0">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-foreground">Hızlı Erişim</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(role === 'teacher' || role === 'admin') && (
                <>
                  <Link href="/courses/new" className="card-hover group relative flex flex-col items-center gap-3 p-6 rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 group-hover:from-primary/25 group-hover:to-primary/10 transition-all group-hover:scale-110">
                      <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <span className="relative text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">Yeni Kurs</span>
                  </Link>
                  <Link href="/attendance" className="card-hover group relative flex flex-col items-center gap-3 p-6 rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 group-hover:from-emerald-500/25 group-hover:to-emerald-500/10 transition-all group-hover:scale-110">
                      <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </div>
                    <span className="relative text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">Yoklama Al</span>
                  </Link>
                </>
              )}
              <Link href="/courses" className="card-hover group relative flex flex-col items-center gap-3 p-6 rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/15 to-blue-500/5 group-hover:from-blue-500/25 group-hover:to-blue-500/10 transition-all group-hover:scale-110">
                  <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <span className="relative text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">Kurslarım</span>
              </Link>
              <Link href="/reports" className="card-hover group relative flex flex-col items-center gap-3 p-6 rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500/15 to-violet-500/5 group-hover:from-violet-500/25 group-hover:to-violet-500/10 transition-all group-hover:scale-110">
                  <svg className="w-5 h-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="relative text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">Raporlar</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
