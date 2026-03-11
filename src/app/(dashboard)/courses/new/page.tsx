'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Header from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { generateWeekDates, formatDate, DAY_NAMES } from '@/lib/utils/weeks'

type Teacher = { id: string; full_name: string; role: string }

export default function NewCoursePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [selectedTeacherId, setSelectedTeacherId] = useState('')

  const [form, setForm] = useState({
    title: '', description: '', start_date: '', end_date: '',
    day_of_week: '1', time_slot: '', capacity: '20', price_per_session: '0',
  })

  useEffect(() => {
    async function loadRoleAndTeachers() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
      if (profile?.role === 'admin') {
        setIsAdmin(true)
        const res = await fetch('/api/admin/users')
        if (res.ok) {
          const all: Teacher[] = await res.json()
          const teacherList = all.filter(u => u.role === 'teacher')
          setTeachers(teacherList)
          if (teacherList.length > 0) setSelectedTeacherId(teacherList[0].id)
        }
      }
    }
    loadRoleAndTeachers()
  }, [])

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const teacherId = isAdmin && selectedTeacherId ? selectedTeacherId : user.id

    const { data: course, error: courseErr } = await supabase
      .from('courses')
      .insert({
        teacher_id: teacherId,
        title: form.title,
        description: form.description || null,
        start_date: form.start_date,
        end_date: form.end_date,
        day_of_week: Number(form.day_of_week),
        time_slot: form.time_slot,
        capacity: Number(form.capacity),
        price_per_session: Number(form.price_per_session),
      })
      .select().single()

    if (courseErr || !course) {
      setError('Kurs oluşturulamadı: ' + courseErr?.message)
      setLoading(false)
      return
    }

    const weekDates = generateWeekDates(form.start_date, form.end_date, Number(form.day_of_week))
    if (weekDates.length > 0) {
      await supabase.from('weeks').insert(
        weekDates.map((date, i) => ({
          course_id: course.id,
          week_number: i + 1,
          date: formatDate(date),
          is_makeup: false,
        }))
      )
    }

    router.push(`/courses/${course.id}`)
  }

  return (
    <>
      <Header title="Yeni Kurs" subtitle="Kurs bilgilerini doldurun" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">
          <div className="animate-scale-in">
            <Card className="max-w-2xl overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
              <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
              <CardContent className="p-6 lg:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">

                  {/* Admin: Öğretmen Seçimi */}
                  {isAdmin && (
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/5 to-violet-500/[0.02] border border-violet-500/10 space-y-2">
                      <Label htmlFor="teacher_select" className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                        <div className="w-5 h-5 rounded-md bg-violet-500/10 flex items-center justify-center">
                          <svg className="w-3 h-3 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        Öğretmen <span className="text-destructive text-xs">*</span>
                      </Label>
                      <select
                        id="teacher_select"
                        title="Öğretmen seçin"
                        value={selectedTeacherId}
                        onChange={e => setSelectedTeacherId(e.target.value)}
                        required={isAdmin}
                        className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                      >
                        {teachers.length === 0 ? (
                          <option value="">Öğretmen bulunamadı</option>
                        ) : (
                          teachers.map(t => (
                            <option key={t.id} value={t.id}>{t.full_name}</option>
                          ))
                        )}
                      </select>
                    </div>
                  )}

                  {/* Kurs Adı */}
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-sm font-semibold flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center">
                        <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      Kurs Adı <span className="text-destructive text-xs">*</span>
                    </Label>
                    <Input id="title" required value={form.title}
                      onChange={(e) => set('title', e.target.value)} placeholder="ör: Matematik Kursu"
                      className="bg-background h-11" />
                  </div>

                  {/* Açıklama */}
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-sm font-semibold">Açıklama</Label>
                    <textarea
                      id="description" rows={3} value={form.description}
                      onChange={(e) => set('description', e.target.value)}
                      placeholder="Kurs hakkında kısa bir açıklama..."
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none transition-all"
                    />
                  </div>

                  {/* Tarih ve Zaman */}
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-muted/60 to-muted/20 border border-border/30 space-y-4">
                    <p className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center">
                        <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      Tarih ve Zaman
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="start_date" className="text-xs font-medium">Başlangıç <span className="text-destructive">*</span></Label>
                        <Input id="start_date" type="date" required value={form.start_date}
                          onChange={(e) => set('start_date', e.target.value)} className="bg-background h-10" />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="end_date" className="text-xs font-medium">Bitiş <span className="text-destructive">*</span></Label>
                        <Input id="end_date" type="date" required value={form.end_date}
                          onChange={(e) => set('end_date', e.target.value)} className="bg-background h-10" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="day_of_week" className="text-xs font-medium">Ders Günü <span className="text-destructive">*</span></Label>
                        <select
                          id="day_of_week" required value={form.day_of_week} title="Ders Günü"
                          onChange={(e) => set('day_of_week', e.target.value)}
                          className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                        >
                          {DAY_NAMES.map((name, i) => (
                            <option key={i} value={i}>{name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="time_slot" className="text-xs font-medium">Saat <span className="text-destructive">*</span></Label>
                        <Input id="time_slot" required value={form.time_slot}
                          onChange={(e) => set('time_slot', e.target.value)} placeholder="09:00-10:00" className="bg-background h-10" />
                      </div>
                    </div>
                  </div>

                  {/* Kapasite & Ücret */}
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/5 to-emerald-500/[0.02] border border-emerald-500/10 space-y-4">
                    <p className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                      <div className="w-5 h-5 rounded-md bg-emerald-500/10 flex items-center justify-center">
                        <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      Kapasite ve Ücret
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="capacity" className="text-xs font-medium">Kapasite</Label>
                        <Input id="capacity" type="number" min="1" value={form.capacity}
                          onChange={(e) => set('capacity', e.target.value)} className="bg-background h-10" />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="price" className="text-xs font-medium">Seans Ücreti (₺)</Label>
                        <Input id="price" type="number" min="0" step="0.01" value={form.price_per_session}
                          onChange={(e) => set('price_per_session', e.target.value)} className="bg-background h-10" />
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2.5 rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive animate-scale-in">
                      <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1 h-11">
                      İptal
                    </Button>
                    <Button type="submit" disabled={loading} className="flex-1 h-11">
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Kaydediliyor...
                        </span>
                      ) : 'Kursu Oluştur'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
