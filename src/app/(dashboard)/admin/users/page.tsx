import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import AddUserSheet from '@/components/admin/AddUserSheet'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  teacher: 'Öğretmen',
  accounting: 'Muhasebe',
}

const ROLE_COLORS: Record<string, string> = {
  admin: 'text-violet-700 bg-violet-500/10 border-violet-500/20',
  teacher: 'text-blue-700 bg-blue-500/10 border-blue-500/20',
  accounting: 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20',
}

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('users').select('role').eq('id', user!.id).single()
  if (profile?.role !== 'admin') redirect('/')

  const { data: users } = await supabase
    .from('users')
    .select('id, email, full_name, role, created_at, is_active')
    .order('created_at', { ascending: false })

  return (
    <>
      <Header title="Kullanıcı Yönetimi" subtitle={`${users?.length ?? 0} kullanıcı`}>
        <AddUserSheet />
      </Header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">
          <div className="animate-scale-in">
            <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
              <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
              <CardContent className="p-0">
                {!users?.length ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-primary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-foreground mb-1">Henüz kullanıcı yok</p>
                    <p className="text-xs text-muted-foreground">İlk kullanıcıyı ekleyerek başlayın</p>
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/30 bg-muted/20">
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Ad Soyad</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">E-posta</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Rol</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Kayıt</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Durum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {users.map((u, index) => (
                        <tr key={u.id} className="hover:bg-muted/20 transition-colors" style={{ animationDelay: `${index * 30}ms` }}>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0 shadow-sm">
                                {u.full_name?.charAt(0).toUpperCase() ?? '?'}
                              </div>
                              <span className="font-semibold text-foreground">{u.full_name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-muted-foreground hidden sm:table-cell">
                            {u.email}
                          </td>
                          <td className="px-6 py-3.5">
                            <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider ${ROLE_COLORS[u.role] ?? ''}`}>
                              {ROLE_LABELS[u.role] ?? u.role}
                            </Badge>
                          </td>
                          <td className="px-6 py-3.5 hidden lg:table-cell">
                            <Badge variant="secondary" className="text-[10px] font-semibold">
                              {new Date(u.created_at).toLocaleDateString('tr-TR')}
                            </Badge>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${u.is_active ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-muted-foreground/40'}`} />
                              {u.is_active ? 'Aktif' : 'Pasif'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
