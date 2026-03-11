'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RemoveStudentButton({ enrollmentId }: { enrollmentId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function remove() {
    if (!confirm('Öğrenciyi kurstan çıkarmak istediğinize emin misiniz?')) return
    setLoading(true)
    const supabase = createClient()
    await supabase.from('course_students').update({ is_active: false }).eq('id', enrollmentId)
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={remove}
      disabled={loading}
      className="inline-flex items-center gap-1 text-xs text-destructive hover:text-destructive/80 font-medium transition disabled:opacity-50"
    >
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
      {loading ? '...' : 'Çıkar'}
    </button>
  )
}
