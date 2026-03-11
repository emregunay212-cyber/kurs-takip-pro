'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
      <Button size="sm" onClick={() => setOpen(true)}>
        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Öğrenci Ekle
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          {/* Backdrop with blur */}
          <div className="fixed inset-0 bg-black/40 backdrop-blur-md" />

          {/* Modal */}
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border/30 bg-card shadow-2xl shadow-black/25 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Gradient bar */}
            <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/30 bg-muted/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <svg className="w-4.5 h-4.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">Öğrenci Ekle</h3>
                  <p className="text-[11px] text-muted-foreground">Mevcut öğrenci seçin veya yeni oluşturun</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} title="Kapat" className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Search */}
            <div className="p-4">
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <Input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Öğrenci adı ara veya yeni ekle..."
                  className="pl-10 h-11 bg-muted/30 border-border/30 rounded-xl"
                  autoFocus
                />
              </div>
            </div>

            {/* List */}
            <div className="max-h-64 overflow-y-auto px-2 pb-3">
              {filtered.length === 0 && search.trim() && (
                <button
                  onClick={createAndAdd}
                  disabled={loading}
                  className="w-full flex items-center gap-3 px-3 py-3 text-sm text-primary hover:bg-primary/5 rounded-xl transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <span className="font-semibold text-sm">&ldquo;{search}&rdquo; adıyla yeni öğrenci oluştur</span>
                </button>
              )}
              {filtered.map((student) => (
                <button
                  key={student.id}
                  onClick={() => addStudent(student.id)}
                  disabled={adding === student.id}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-sm hover:bg-muted/30 rounded-xl transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0 group-hover:from-primary/25 group-hover:to-primary/10 transition-all">
                      {student.full_name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-foreground font-medium">{student.full_name}</span>
                  </div>
                  {student.phone && <span className="text-xs text-muted-foreground">{student.phone}</span>}
                </button>
              ))}
              {filtered.length === 0 && !search.trim() && students.length > 0 && enrolledIds.length === students.length && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Tüm öğrenciler zaten kayıtlı
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
