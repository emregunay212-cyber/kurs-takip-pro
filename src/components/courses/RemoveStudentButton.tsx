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
      className="text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50"
    >
      Çıkar
    </button>
  )
}
