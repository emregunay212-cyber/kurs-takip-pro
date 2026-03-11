'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const ROLE_OPTIONS = [
  { value: 'teacher', label: 'Öğretmen' },
  { value: 'accounting', label: 'Muhasebe' },
]

export default function AddUserSheet() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'teacher',
  })

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function reset() {
    setForm({ full_name: '', email: '', password: '', role: 'teacher' })
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error ?? 'Kullanıcı eklenemedi')
      return
    }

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
        Yeni Kullanıcı
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setOpen(false); reset() }}>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-md" />

          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border/30 bg-card shadow-2xl shadow-black/25 animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />

            <div className="flex items-center justify-between px-5 py-4 border-b border-border/30 bg-muted/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">Yeni Kullanıcı</h3>
                  <p className="text-[11px] text-muted-foreground">Sisteme kullanıcı ekleyin</p>
                </div>
              </div>
              <button onClick={() => { setOpen(false); reset() }} title="Kapat" className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="u-name" className="text-xs font-semibold">
                  Ad Soyad <span className="text-destructive">*</span>
                </Label>
                <Input id="u-name" required value={form.full_name} onChange={e => set('full_name', e.target.value)}
                  placeholder="Ad ve soyad" className="bg-background h-10" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="u-email" className="text-xs font-semibold">
                  E-posta <span className="text-destructive">*</span>
                </Label>
                <Input id="u-email" type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                  placeholder="kullanici@ornek.com" className="bg-background h-10" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="u-password" className="text-xs font-semibold">
                  Şifre <span className="text-destructive">*</span>
                </Label>
                <Input id="u-password" type="password" required minLength={6} value={form.password}
                  onChange={e => set('password', e.target.value)}
                  placeholder="En az 6 karakter" className="bg-background h-10" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="u-role" className="text-xs font-semibold">Rol</Label>
                <select
                  id="u-role"
                  title="Rol seçin"
                  value={form.role}
                  onChange={e => set('role', e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                >
                  {ROLE_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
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
                <Button type="button" variant="outline" onClick={() => { setOpen(false); reset() }} className="flex-1 h-10">
                  İptal
                </Button>
                <Button type="submit" disabled={loading} className="flex-1 h-10">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Ekleniyor...
                    </span>
                  ) : 'Kullanıcı Ekle'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
