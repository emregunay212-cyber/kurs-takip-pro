'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError('E-posta veya şifre hatalı.')
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.97_0.01_264)] via-[oklch(0.95_0.02_264)] to-[oklch(0.97_0.01_280)]" />

      {/* Decorative orbs */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[oklch(0.49_0.24_264_/_0.06)] rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[oklch(0.55_0.22_264_/_0.05)] rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[oklch(0.49_0.24_264_/_0.03)] rounded-full blur-3xl" />

      {/* Dot pattern */}
      <div className="absolute inset-0 dot-grid opacity-40" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-sm space-y-8 animate-scale-in">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[oklch(0.49_0.24_264)] to-[oklch(0.40_0.20_280)] shadow-xl shadow-[oklch(0.49_0.24_264_/_0.3)] animate-pulse-glow">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-[3px] border-white shadow-sm" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Kurs Takip Pro</h1>
            <p className="text-sm text-muted-foreground mt-1">Profesyonel kurs yönetim sistemi</p>
          </div>
        </div>

        {/* Login Card */}
        <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-xl shadow-2xl shadow-black/5">
          <div className="h-1 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
          <CardHeader className="space-y-1 pb-4 pt-6">
            <CardTitle className="text-lg font-bold">Giriş Yap</CardTitle>
            <CardDescription className="text-sm">Hesabınıza erişmek için giriş yapın</CardDescription>
          </CardHeader>
          <CardContent className="pb-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold">E-posta</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@okul.com" required className="h-11 bg-background" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold">Şifre</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" required className="h-11 bg-background" />
              </div>

              {error && (
                <div className="flex items-center gap-2.5 rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive animate-scale-in">
                  <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-11 text-sm font-semibold" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Giriş yapılıyor...
                  </span>
                ) : 'Giriş Yap'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground/60">
          © 2026 Kurs Takip Pro — Tüm hakları saklıdır
        </p>
      </div>
    </div>
  )
}
