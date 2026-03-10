'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Header from '@/components/layout/Header'
import { generateWeekDates, formatDate, DAY_NAMES } from '@/lib/utils/weeks'

export default function NewCoursePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    day_of_week: '1',
    time_slot: '',
    capacity: '20',
    price_per_session: '0',
  })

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

    // Kursu oluştur
    const { data: course, error: courseErr } = await supabase
      .from('courses')
      .insert({
        teacher_id: user.id,
        title: form.title,
        description: form.description || null,
        start_date: form.start_date,
        end_date: form.end_date,
        day_of_week: Number(form.day_of_week),
        time_slot: form.time_slot,
        capacity: Number(form.capacity),
        price_per_session: Number(form.price_per_session),
      })
      .select()
      .single()

    if (courseErr || !course) {
      setError('Kurs oluşturulamadı: ' + courseErr?.message)
      setLoading(false)
      return
    }

    // Haftalık dersleri otomatik oluştur
    const weekDates = generateWeekDates(form.start_date, form.end_date, Number(form.day_of_week))
    const weeks = weekDates.map((date, i) => ({
      course_id: course.id,
      week_number: i + 1,
      date: formatDate(date),
      is_makeup: false,
    }))

    if (weeks.length > 0) {
      await supabase.from('weeks').insert(weeks)
    }

    router.push(`/courses/${course.id}`)
  }

  return (
    <>
      <Header title="Yeni Kurs" subtitle="Kurs bilgilerini doldurun" />
      <div className="flex-1 p-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Kurs Adı *</label>
            <input
              type="text" required
              value={form.title} onChange={(e) => set('title', e.target.value)}
              placeholder="ör: Matematik Kursu"
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Açıklama</label>
            <textarea
              rows={2}
              value={form.description} onChange={(e) => set('description', e.target.value)}
              placeholder="İsteğe bağlı açıklama..."
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Başlangıç Tarihi *</label>
              <input
                type="date" required
                value={form.start_date} onChange={(e) => set('start_date', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Bitiş Tarihi *</label>
              <input
                type="date" required
                value={form.end_date} onChange={(e) => set('end_date', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Ders Günü *</label>
              <select
                required
                value={form.day_of_week} onChange={(e) => set('day_of_week', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {DAY_NAMES.map((name, i) => (
                  <option key={i} value={i}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Saat *</label>
              <input
                type="text" required
                value={form.time_slot} onChange={(e) => set('time_slot', e.target.value)}
                placeholder="09:00-10:00"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Kapasite</label>
              <input
                type="number" min="1"
                value={form.capacity} onChange={(e) => set('capacity', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Seans Ücreti (₺)</label>
              <input
                type="number" min="0" step="0.01"
                value={form.price_per_session} onChange={(e) => set('price_per_session', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-2.5 px-4 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition"
            >
              İptal
            </button>
            <button
              type="submit" disabled={loading}
              className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-lg transition"
            >
              {loading ? 'Kaydediliyor...' : 'Kursu Oluştur'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
