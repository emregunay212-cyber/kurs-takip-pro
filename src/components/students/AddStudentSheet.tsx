'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function AddStudentSheet() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    parent_name: '',
    parent_phone: '',
    birth_date: '',
  })

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function reset() {
    setForm({ full_name: '', phone: '', email: '', parent_name: '', parent_phone: '', birth_date: '' })
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { error: err } = await supabase.from('students').insert({
      full_name: form.full_name,
      phone: form.phone || null,
      email: form.email || null,
      parent_name: form.parent_name || null,
      parent_phone: form.parent_phone || null,
      birth_date: form.birth_date || null,
    })

    if (err) {
      setError('Öğrenci eklenemedi: ' + err.message)
      setLoading(false)
      return
    }

    setLoading(false)
    setOpen(false)
    reset()
    router.refresh()
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Yeni Öğrenci
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setOpen(false); reset() }}>
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/40 backdrop-blur-md" />

          {/* Modal */}
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/30 bg-card shadow-2xl shadow-black/25 animate-scale-in"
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
                  <h3 className="font-semibold text-foreground text-sm">Yeni Öğrenci</h3>
                  <p className="text-[11px] text-muted-foreground">Öğrenci bilgilerini girin</p>
                </div>
              </div>
              <button onClick={() => { setOpen(false); reset() }} title="Kapat" className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {/* Ad Soyad */}
              <div className="space-y-2">
                <Label htmlFor="student-name" className="text-sm font-semibold flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center">
                    <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  Ad Soyad <span className="text-destructive text-xs">*</span>
                </Label>
                <Input
                  id="student-name"
                  type="text" required
                  value={form.full_name} onChange={(e) => set('full_name', e.target.value)}
                  placeholder="Öğrenci adı soyadı"
                  className="bg-background h-11"
                />
              </div>

              {/* İletişim */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border/30 space-y-4">
                <p className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center">
                    <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  İletişim Bilgileri
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="student-phone" className="text-xs font-medium">Telefon</Label>
                    <Input id="student-phone" type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)}
                      placeholder="05xx xxx xx xx" className="bg-background h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="student-birth" className="text-xs font-medium">Doğum Tarihi</Label>
                    <Input id="student-birth" type="date" value={form.birth_date} onChange={(e) => set('birth_date', e.target.value)}
                      className="bg-background h-10" />
                  </div>
                </div>
              </div>

              {/* Veli */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/5 to-violet-500/[0.02] border border-violet-500/10 space-y-4">
                <p className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <div className="w-5 h-5 rounded-md bg-violet-500/10 flex items-center justify-center">
                    <svg className="w-3 h-3 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  Veli Bilgileri
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="parent-name" className="text-xs font-medium">Veli Adı</Label>
                    <Input id="parent-name" type="text" value={form.parent_name} onChange={(e) => set('parent_name', e.target.value)}
                      placeholder="Veli adı soyadı" className="bg-background h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="parent-phone" className="text-xs font-medium">Veli Telefonu</Label>
                    <Input id="parent-phone" type="tel" value={form.parent_phone} onChange={(e) => set('parent_phone', e.target.value)}
                      placeholder="05xx xxx xx xx" className="bg-background h-10" />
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

              <div className="flex gap-3 pt-1">
                <Button type="button" variant="outline" onClick={() => { setOpen(false); reset() }} className="flex-1 h-11">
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
                  ) : 'Öğrenci Ekle'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
