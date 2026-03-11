import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY eksik')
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

// PUT /api/admin/users/[id] — Kullanıcı güncelle
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const caller = await requireAdmin()
  if (!caller) return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 })

  const { id } = await params
  const { full_name, email, password } = await req.json()

  const adminClient = getAdminClient()
  const updates: Record<string, string> = {}
  if (email) updates.email = email
  if (password) updates.password = password

  if (Object.keys(updates).length > 0) {
    const { error: authErr } = await adminClient.auth.admin.updateUserById(id, updates)
    if (authErr) return NextResponse.json({ error: authErr.message }, { status: 500 })
  }

  if (full_name || email) {
    const profileUpdates: Record<string, string> = {}
    if (full_name) profileUpdates.full_name = full_name
    if (email) profileUpdates.email = email

    const { error: profileErr } = await adminClient
      .from('users')
      .update(profileUpdates)
      .eq('id', id)

    if (profileErr) return NextResponse.json({ error: profileErr.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

// DELETE /api/admin/users/[id] — Kullanıcıyı devre dışı bırak
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const caller = await requireAdmin()
  if (!caller) return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 403 })

  const { id } = await params
  const adminClient = getAdminClient()

  const { error } = await adminClient
    .from('users')
    .update({ is_active: false })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
