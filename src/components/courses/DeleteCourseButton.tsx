'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

export default function DeleteCourseButton({ courseId, courseTitle }: { courseId: string; courseTitle: string }) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    async function handleDelete() {
        setLoading(true)
        const supabase = createClient()
        await supabase.from('courses').delete().eq('id', courseId)
        setLoading(false)
        setOpen(false)
        router.push('/courses')
        router.refresh()
    }

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs text-destructive hover:text-destructive/80 font-semibold transition px-3 py-2 rounded-lg hover:bg-destructive/5"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Kursu Sil
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-md" />
                    <div
                        className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-border/30 bg-card shadow-2xl shadow-black/25 animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-1.5 bg-gradient-to-r from-red-500 via-red-400 to-red-300" />
                        <div className="p-6 text-center">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500/15 to-red-500/5 flex items-center justify-center mx-auto mb-4">
                                <svg className="w-7 h-7 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </div>
                            <h3 className="text-base font-bold text-foreground mb-2">Kursu Sil</h3>
                            <p className="text-sm text-muted-foreground mb-1">
                                <span className="font-semibold text-foreground">&ldquo;{courseTitle}&rdquo;</span> kursunu silmek istediğinize emin misiniz?
                            </p>
                            <p className="text-xs text-destructive/70 mb-6">
                                Tüm hafta, yoklama ve öğrenci kayıtları kalıcı olarak silinecektir.
                            </p>
                            <div className="flex gap-3">
                                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1 h-10">
                                    İptal
                                </Button>
                                <Button type="button" variant="destructive" onClick={handleDelete} disabled={loading} className="flex-1 h-10">
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            Siliniyor...
                                        </span>
                                    ) : 'Evet, Sil'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
