import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'

export default async function ReportsPage() {
  const supabase = await createClient()

  const [
    { count: totalStudents },
    { count: totalCourses },
    { count: totalPayments },
    { data: revenueData },
  ] = await Promise.all([
    supabase.from('students').select('id', { count: 'exact', head: true }),
    supabase.from('courses').select('id', { count: 'exact', head: true }),
    supabase.from('payments').select('id', { count: 'exact', head: true }),
    supabase.from('payments').select('amount'),
  ])

  const totalRevenue = (revenueData || []).reduce((sum, p) => sum + Number(p.amount), 0)

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const monthlyRevenue = (revenueData || [])
    .filter(p => {
      // payments table doesn't have created_at here; use amount only for total
      return true
    })
    .reduce((sum, p) => sum + Number(p.amount), 0)

  // Aylık gelir için ayrı sorgu
  const startOfMonth = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`
  const { data: monthlyData } = await supabase
    .from('payments')
    .select('amount')
    .gte('payment_date', startOfMonth)

  const monthlyTotal = (monthlyData || []).reduce((sum, p) => sum + Number(p.amount), 0)

  const stats = [
    {
      label: 'Toplam Öğrenci',
      value: totalStudents ?? 0,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'from-blue-500/20 to-blue-500/5 text-blue-600',
      bg: 'hover:shadow-blue-500/10',
    },
    {
      label: 'Toplam Kurs',
      value: totalCourses ?? 0,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      color: 'from-primary/20 to-primary/5 text-primary',
      bg: 'hover:shadow-primary/10',
    },
    {
      label: 'Bu Ayki Gelir',
      value: new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(monthlyTotal),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      color: 'from-emerald-500/20 to-emerald-500/5 text-emerald-600',
      bg: 'hover:shadow-emerald-500/10',
    },
    {
      label: 'Toplam Gelir',
      value: new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(totalRevenue),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'from-violet-500/20 to-violet-500/5 text-violet-600',
      bg: 'hover:shadow-violet-500/10',
    },
  ]

  return (
    <>
      <Header title="Raporlar" subtitle="Genel istatistikler ve özet" />

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8 space-y-8 max-w-5xl">

          {/* İstatistik Kartları */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 animate-scale-in">
            {stats.map((stat, i) => (
              <div
                key={i}
                className={`group relative overflow-hidden rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm p-6 shadow-sm hover:shadow-xl transition-all duration-500 ${stat.bg}`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  <div className={`w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                    {stat.icon}
                  </div>
                </div>
                <p className="text-2xl font-black text-foreground tabular-nums">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Yakında */}
          <div className="animate-slide-up delay-200 opacity-0 relative overflow-hidden rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm p-10 text-center">
            <div className="h-1.5 absolute top-0 left-0 right-0 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mx-auto mb-5">
              <svg className="w-8 h-8 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-base font-semibold text-foreground mb-2">Detaylı Raporlar Yakında</p>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Excel/PDF dışa aktarma, aylık karşılaştırma ve öğrenci bazlı devam raporları eklenecek.
            </p>
          </div>

        </div>
      </div>
    </>
  )
}
