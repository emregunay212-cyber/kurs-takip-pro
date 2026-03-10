'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Student } from '@/types'

interface Props {
  courseId: string
  enrolledIds: string[]
}

export default function AddStudentModal({ courseId, enrolledIds }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [students, setStudents] = useState<Student[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const supabase = createClient()
    supabase
      .from('students')
      .select('*')
      .order('full_name')
      .then(({ data }) => setStudents(data ?? []))
  }, [open])

  const filtered = students.filter(
    (s) =>
      !enrolledIds.includes(s.id) &&
      s.full_name.toLowerCase().includes(search.toLowerCase())
  )

  async function addStudent(studentId: string) {
    setAdding(studentId)
    const supabase = createClient()
    await supabase.from('course_students').insert({
      course_id: courseId,
      student_id: studentId,
    })
    setAdding(null)
    setOpen(false)
    router.refresh()
  }

  async function createAndAdd() {
    if (!search.trim()) return
    setLoading(true)
    const supabase = createClient()
    const { data: student } = await supabase
      .from('students')
      .insert({ full_name: search.trim() })
      .select()
      .single()

    if (student) {
      await supabase.from('course_students').insert({
        course_id: courseId,
        student_id: student.id,
      })
    }
    setLoading(false)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Öğrenci Ekle
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Öğrenci Ekle</h3>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Öğrenci adı ara veya yeni ekle..."
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="max-h-64 overflow-y-auto px-2 pb-2">
              {filtered.length === 0 && search.trim() && (
                <button
                  onClick={createAndAdd}
                  disabled={loading}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  &ldquo;{search}&rdquo; adıyla yeni öğrenci oluştur ve ekle
                </button>
              )}
              {filtered.map((student) => (
                <button
                  key={student.id}
                  onClick={() => addStudent(student.id)}
                  disabled={adding === student.id}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-sm hover:bg-slate-50 rounded-lg transition"
                >
                  <span className="text-slate-800">{student.full_name}</span>
                  {student.phone && <span className="text-xs text-slate-400">{student.phone}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
