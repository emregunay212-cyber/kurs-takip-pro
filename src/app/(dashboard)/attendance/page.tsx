import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DAY_NAMES } from '@/lib/utils/weeks'
import type { UserRole } from '@/types'

export default async function AttendancePage({
    searchParams,
}: {
    searchParams: Promise<{ courseId?: string }>
}) {
    const { courseId: selectedCourseId } = await searchParams
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('users').select('role').eq('id', user!.id).single()
    const role = (profile?.role ?? 'teacher') as UserRole

    // Rol kontrolü — accounting kullanıcıları yoklama sayfasına erişemez
    if (role === 'accounting') redirect('/')

    // Kursları getir
    let coursesQuery = supabase
        .from('courses')
        .select('id, title, day_of_week, time_slot')
        .order('title')

    if (role === 'teacher') {
        coursesQuery = coursesQuery.eq('teacher_id', user!.id) as typeof coursesQuery
    }

    const { data: courses } = await coursesQuery
    const activeCourseId = selectedCourseId || courses?.[0]?.id
    const activeCourse = courses?.find(c => c.id === activeCourseId)

    // Aktif kursun haftalarını getir
    let weeks: { id: string; week_number: number; date: string; is_makeup: boolean; attendance_count: number }[] = []

    if (activeCourseId) {
        const { data: weeksData } = await supabase
            .from('weeks')
            .select('id, week_number, date, is_makeup')
            .eq('course_id', activeCourseId)
            .order('week_number')

        // Her hafta için yoklama sayısını kontrol et
        if (weeksData) {
            const weekIds = weeksData.map(w => w.id)
            const { data: attendanceData } = await supabase
                .from('attendance')
                .select('week_id')
                .in('week_id', weekIds)

            const countMap: Record<string, number> = {}
            attendanceData?.forEach(a => {
                countMap[a.week_id] = (countMap[a.week_id] || 0) + 1
            })

            weeks = weeksData.map(w => ({
                ...w,
                attendance_count: countMap[w.id] || 0,
            }))
        }
    }

    // Kayıtlı öğrenci sayısı
    let enrolledCount = 0
    if (activeCourseId) {
        const { count } = await supabase
            .from('course_students')
            .select('id', { count: 'exact' })
            .eq('course_id', activeCourseId)
            .eq('is_active', true)
        enrolledCount = count ?? 0
    }

    // Bugünün tarihini bul — en yakın haftayı vurgula
    const today = new Date().toISOString().split('T')[0]

    return (
        <>
            <Header title="Yoklama" subtitle="Haftalık yoklama takibi" />

            <div className="flex-1 overflow-y-auto">
                <div className="p-6 lg:p-8 space-y-6 max-w-5xl">

                    {/* Kurs Seçimi */}
                    {courses && courses.length > 0 ? (
                        <>
                            <div className="animate-scale-in">
                                <p className="text-xs font-bold text-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                        </svg>
                                    </div>
                                    Kurs Seçin
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {courses.map((course) => (
                                        <Link
                                            key={course.id}
                                            href={`/attendance?courseId=${course.id}`}
                                            className={`
                        card-hover px-4 py-2.5 rounded-xl text-sm font-medium transition-all border
                        ${course.id === activeCourseId
                                                    ? 'bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-primary shadow-lg shadow-primary/20'
                                                    : 'bg-card/80 backdrop-blur-sm border-border/40 text-foreground hover:border-primary/30'
                                                }
                      `}
                                        >
                                            {course.title}
                                            <span className={`ml-2 text-xs ${course.id === activeCourseId ? 'text-white/60' : 'text-muted-foreground'}`}>
                                                {DAY_NAMES[course.day_of_week]}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Hafta Listesi */}
                            {activeCourse && weeks.length > 0 && (
                                <div className="animate-slide-up delay-100 opacity-0">
                                    <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                                        <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
                                        <div className="px-6 py-4 border-b border-border/30 bg-muted/10 flex items-center justify-between">
                                            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2.5">
                                                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
                                                    <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                                    </svg>
                                                </div>
                                                {activeCourse.title}
                                                <Badge variant="secondary" className="text-[10px] font-semibold">{weeks.length} hafta</Badge>
                                            </h2>
                                            <span className="text-xs text-muted-foreground">{enrolledCount} öğrenci</span>
                                        </div>

                                        <div className="divide-y divide-border/30">
                                            {weeks.map((week) => {
                                                const isPast = week.date < today
                                                const isToday = week.date === today
                                                const hasAttendance = week.attendance_count > 0
                                                const isComplete = week.attendance_count >= enrolledCount && enrolledCount > 0

                                                return (
                                                    <Link
                                                        key={week.id}
                                                        href={`/attendance/${activeCourseId}/${week.id}`}
                                                        className={`flex items-center justify-between px-6 py-4 hover:bg-muted/20 transition-colors group ${isToday ? 'bg-primary/[0.03]' : ''}`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all
                                ${isComplete
                                                                    ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-500/25'
                                                                    : hasAttendance
                                                                        ? 'bg-gradient-to-br from-amber-500/20 to-amber-500/5 text-amber-700'
                                                                        : isToday
                                                                            ? 'bg-gradient-to-br from-primary/20 to-primary/5 text-primary ring-2 ring-primary/20'
                                                                            : 'bg-gradient-to-br from-muted/60 to-muted/30 text-muted-foreground'
                                                                }
                              `}>
                                                                {isComplete ? (
                                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                ) : (
                                                                    week.week_number
                                                                )}
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm font-semibold text-foreground">{week.week_number}. Hafta</span>
                                                                    {isToday && (
                                                                        <Badge variant="secondary" className="bg-primary/10 text-primary text-[10px] font-bold">Bugün</Badge>
                                                                    )}
                                                                    {week.is_makeup && (
                                                                        <Badge variant="secondary" className="bg-amber-500/10 text-amber-700 text-[10px] font-semibold">Telafi</Badge>
                                                                    )}
                                                                </div>
                                                                <span className="text-xs text-muted-foreground">{week.date}</span>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-3">
                                                            {hasAttendance && (
                                                                <span className={`text-xs font-medium ${isComplete ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                                    {week.attendance_count}/{enrolledCount}
                                                                </span>
                                                            )}
                                                            <svg className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                            </svg>
                                                        </div>
                                                    </Link>
                                                )
                                            })}
                                        </div>
                                    </Card>
                                </div>
                            )}

                            {activeCourse && weeks.length === 0 && (
                                <div className="animate-fade-in flex flex-col items-center justify-center py-16 text-center">
                                    <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                                        <svg className="w-8 h-8 text-muted-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-medium text-foreground mb-1">Henüz hafta oluşturulmamış</p>
                                    <p className="text-xs text-muted-foreground">Kurs detay sayfasında haftalar otomatik oluşturulur</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="animate-fade-in flex flex-col items-center justify-center py-24 text-center">
                            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mb-6">
                                <svg className="w-10 h-10 text-primary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                            </div>
                            <p className="text-base font-semibold text-foreground mb-1">Henüz kurs yok</p>
                            <p className="text-sm text-muted-foreground max-w-xs">Yoklama almak için önce bir kurs oluşturmalısınız</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}
