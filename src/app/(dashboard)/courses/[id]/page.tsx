import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import AddStudentModal from '@/components/courses/AddStudentModal'
import RemoveStudentButton from '@/components/courses/RemoveStudentButton'
import DeleteCourseButton from '@/components/courses/DeleteCourseButton'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { DAY_NAMES } from '@/lib/utils/weeks'

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: course } = await supabase
    .from('courses')
    .select('*, teacher:users(full_name)')
    .eq('id', id)
    .single()

  if (!course) notFound()

  const { data: enrollments } = await supabase
    .from('course_students')
    .select('*, student:students(*)')
    .eq('course_id', id)
    .eq('is_active', true)
    .order('enrollment_date', { ascending: true })

  const { data: weeks } = await supabase
    .from('weeks')
    .select('id, week_number, date, is_makeup')
    .eq('course_id', id)
    .order('week_number')

  const enrolledStudentIds = enrollments?.map((e) => e.student_id) ?? []

  return (
    <>
      <Header title={course.title} subtitle={`${DAY_NAMES[course.day_of_week]} • ${course.time_slot}`}>
        <div className="flex items-center gap-3">
          <Link
            href="/courses"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Kurslar
          </Link>
          <DeleteCourseButton courseId={id} courseTitle={course.title} />
        </div>
      </Header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8 space-y-6 max-w-5xl">

          {/* ======== Kurs Bilgileri ======== */}
          <div className="animate-scale-in">
            <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
              <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
              <CardContent className="p-6">
                <h2 className="text-sm font-semibold text-foreground mb-5 flex items-center gap-2.5">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
                    <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  Kurs Bilgileri
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-muted/60 to-muted/30 border border-border/30">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Başlangıç</p>
                    <p className="text-sm font-bold text-foreground">{course.start_date}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-muted/60 to-muted/30 border border-border/30">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Bitiş</p>
                    <p className="text-sm font-bold text-foreground">{course.end_date}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-primary/8 to-primary/3 border border-primary/10">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Toplam Hafta</p>
                    <p className="text-sm font-bold text-primary">{weeks?.length ?? 0}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/8 to-emerald-500/3 border border-emerald-500/10">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">Seans Ücreti</p>
                    <p className="text-sm font-bold text-emerald-600">
                      {Number(course.price_per_session).toLocaleString('tr-TR')} ₺
                    </p>
                  </div>
                </div>
                {course.description && (
                  <p className="mt-4 text-sm text-muted-foreground bg-muted/30 rounded-xl p-4 border border-border/20 italic">{course.description}</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ======== Öğrenciler ======== */}
          <div className="animate-slide-up delay-100 opacity-0">
            <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border/30 bg-muted/20">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2.5">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
                    <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  Kayıtlı Öğrenciler
                  <Badge variant="secondary" className="text-[10px] font-semibold">
                    {enrollments?.length ?? 0} / {course.capacity}
                  </Badge>
                </h2>
                <AddStudentModal courseId={id} enrolledIds={enrolledStudentIds} />
              </div>

              {!enrollments?.length ? (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
                    <svg className="w-7 h-7 text-muted-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Henüz öğrenci kaydı yok</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Yukarıdaki butonu kullanarak öğrenci ekleyin</p>
                </div>
              ) : (
                <div className="divide-y divide-border/30">
                  {enrollments.map((enrollment, index) => {
                    const student = enrollment.student as {
                      id: string; full_name: string; phone?: string; parent_phone?: string
                    }
                    return (
                      <div key={enrollment.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-muted/20 transition-colors" style={{ animationDelay: `${index * 50}ms` }}>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0 shadow-sm">
                            {student.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{student.full_name}</p>
                            {student.phone && (
                              <p className="text-xs text-muted-foreground">{student.phone}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/attendance?courseId=${id}`}
                            className="text-xs text-primary hover:text-primary/80 font-semibold transition px-2.5 py-1 rounded-md hover:bg-primary/5"
                          >
                            Yoklama
                          </Link>
                          <RemoveStudentButton enrollmentId={enrollment.id} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          </div>

          {/* ======== Ders Takvimi ======== */}
          {(weeks?.length ?? 0) > 0 && (
            <div className="animate-slide-up delay-200 opacity-0">
              <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                <div className="px-6 py-4 border-b border-border/30 bg-muted/20">
                  <h2 className="text-sm font-semibold text-foreground flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10">
                      <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    Ders Takvimi
                    <Badge variant="secondary" className="text-[10px] font-semibold">{weeks!.length} hafta</Badge>
                  </h2>
                </div>
                <div className="divide-y divide-border/30">
                  {weeks!.map((week) => (
                    <div key={week.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/20 transition-colors text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {week.week_number}
                        </div>
                        <div>
                          <span className="font-semibold text-foreground">{week.week_number}. Hafta</span>
                          <span className="text-muted-foreground ml-2 text-xs">{week.date}</span>
                        </div>
                      </div>
                      {week.is_makeup && (
                        <Badge variant="secondary" className="bg-amber-500/10 text-amber-700 border-amber-200 text-[10px] font-semibold">
                          Telafi
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
