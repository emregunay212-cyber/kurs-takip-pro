import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY eksik — .env.local dosyasına ekleyin')
  return createAdminClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })
}

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return null
  return user
}

// GET /api/admin/users — Tüm öğretmen ve muhasebe kullanıcılarını listele
export async function GET() {
  const caller = await requireAdmin()
  if (!caller) return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 })

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('users')
    .select('id, email, full_name, role, created_at, is_active')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST /api/admin/users — Yeni kullanıcı oluştur
export async function POST(req: NextRequest) {
  const caller = await requireAdmin()
  if (!caller) return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 })

  const { full_name, email, password, role } = await req.json()

  if (!full_name || !email || !password || !role) {
    return NextResponse.json({ error: 'Tüm alanlar zorunludur' }, { status: 400 })
  }
  if (!['teacher', 'accounting'].includes(role)) {
    return NextResponse.json({ error: 'Geçersiz rol' }, { status: 400 })
  }

  const adminClient = getAdminClient()

  // Supabase Auth'da kullanıcı oluştur
  const { data: authData, error: authErr } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name },
  })

  if (authErr || !authData.user) {
    return NextResponse.json({ error: authErr?.message ?? 'Kullanıcı oluşturulamadı' }, { status: 500 })
  }

  // public.users tablosuna kaydet (trigger yapamazsa fallback)
  const { error: profileErr } = await adminClient
    .from('users')
    .upsert({ id: authData.user.id, email, full_name, role, is_active: true })

  if (profileErr) {
    // Auth kaydını geri al
    await adminClient.auth.admin.deleteUser(authData.user.id)
    return NextResponse.json({ error: 'Profil oluşturulamadı: ' + profileErr.message }, { status: 500 })
  }

  return NextResponse.json({ id: authData.user.id, email, full_name, role }, { status: 201 })
}
