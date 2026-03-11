import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { DAY_NAMES } from '@/lib/utils/weeks'

export default async function CoursesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('users').select('role').eq('id', user!.id).single()
  const role = profile?.role ?? 'teacher'

  let query = supabase
    .from('courses')
    .select('*, teacher:users(full_name)')
    .order('created_at', { ascending: false })

  if (role === 'teacher') {
    query = query.eq('teacher_id', user!.id) as typeof query
  }

  const { data: courses } = await query

  return (
    <>
      <Header title="Kurslar" subtitle={`${courses?.length ?? 0} kurs`}>
        {(role === 'teacher' || role === 'admin') && (
          <Button size="sm" render={<Link href="/courses/new" />}>
            <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Yeni Kurs
          </Button>
        )}
      </Header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">
          {!courses?.length ? (
            <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                  <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </div>
              <p className="text-base font-semibold text-foreground mb-1">Henüz kurs yok</p>
              <p className="text-sm text-muted-foreground mb-5 max-w-xs">İlk kursunuzu oluşturarak öğrenci yönetimine başlayın</p>
              {(role === 'teacher' || role === 'admin') && (
                <Button size="sm" render={<Link href="/courses/new" />}>
                  İlk kursu oluştur
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {courses.map((course, index) => (
                <Link key={course.id} href={`/courses/${course.id}`}>
                  <div className={`animate-slide-up opacity-0`} style={{ animationDelay: `${index * 80}ms` }}>
                    <Card className="card-hover group h-full relative overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm cursor-pointer">
                      {/* Gradient top bar */}
                      <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />

                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-4 gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 group-hover:from-primary/25 group-hover:to-primary/10 transition-all shrink-0">
                              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-tight">
                                {course.title}
                              </h3>
                              {course.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{course.description}</p>
                              )}
                            </div>
                          </div>
                          <Badge variant="secondary" className="shrink-0 text-[10px] font-semibold uppercase tracking-wide">
                            {DAY_NAMES[course.day_of_week]}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mb-4">
                          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40 text-xs">
                            <svg className="w-3.5 h-3.5 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-muted-foreground font-medium">{course.time_slot}</span>
                          </div>
                          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40 text-xs">
                            <svg className="w-3.5 h-3.5 text-primary/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="text-muted-foreground font-medium">{course.capacity} kişi</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-border/30">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {course.start_date}
                          </div>
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                            {Number(course.price_per_session).toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
