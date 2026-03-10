import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import AddStudentModal from '@/components/courses/AddStudentModal'
import RemoveStudentButton from '@/components/courses/RemoveStudentButton'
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

  // Kayıtlı öğrenciler
  const { data: enrollments } = await supabase
    .from('course_students')
    .select('*, student:students(*)')
    .eq('course_id', id)
    .eq('is_active', true)
    .order('enrollment_date', { ascending: true })

  // Haftalar
  const { data: weeks } = await supabase
    .from('weeks')
    .select('id, week_number, date, is_makeup')
    .eq('course_id', id)
    .order('week_number')

  const enrolledStudentIds = enrollments?.map((e) => e.student_id) ?? []

  return (
    <>
      <Header title={course.title} subtitle={`${DAY_NAMES[course.day_of_week]} • ${course.time_slot}`}>
        <Link
          href="/courses"
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kurslar
        </Link>
      </Header>

      <div className="flex-1 p-6 space-y-6">
        {/* Kurs Bilgileri */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">Kurs Bilgileri</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-slate-400 text-xs">Başlangıç</p>
              <p className="font-medium text-slate-800">{course.start_date}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Bitiş</p>
              <p className="font-medium text-slate-800">{course.end_date}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Toplam Hafta</p>
              <p className="font-medium text-slate-800">{weeks?.length ?? 0}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Seans Ücreti</p>
              <p className="font-medium text-emerald-600">
                {Number(course.price_per_session).toLocaleString('tr-TR')} ₺
              </p>
            </div>
          </div>
          {course.description && (
            <p className="mt-3 text-sm text-slate-500">{course.description}</p>
          )}
        </div>

        {/* Öğrenciler */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">
              Kayıtlı Öğrenciler
              <span className="ml-2 text-xs font-normal text-slate-400">
                {enrollments?.length ?? 0} / {course.capacity}
              </span>
            </h2>
            <AddStudentModal courseId={id} enrolledIds={enrolledStudentIds} />
          </div>

          {!enrollments?.length ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              Henüz öğrenci kaydı yok
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {enrollments.map((enrollment) => {
                const student = enrollment.student as {
                  id: string; full_name: string; phone?: string; parent_phone?: string
                }
                return (
                  <div key={enrollment.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{student.full_name}</p>
                      {student.phone && (
                        <p className="text-xs text-slate-400">{student.phone}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/attendance?courseId=${id}`}
                        className="text-xs text-indigo-600 hover:underline"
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
        </div>

        {/* Haftalar */}
        {(weeks?.length ?? 0) > 0 && (
          <div className="bg-white rounded-xl border border-slate-200">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-700">Ders Takvimi</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {weeks!.map((week) => (
                <div key={week.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                  <span className="text-slate-600">
                    <span className="font-medium text-slate-800 mr-2">{week.week_number}. Hafta</span>
                    {week.date}
                  </span>
                  {week.is_makeup && (
                    <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Telafi</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
