import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import AddStudentSheet from '@/components/students/AddStudentSheet'

export default async function StudentsPage() {
  const supabase = await createClient()

  const { data: students } = await supabase
    .from('students')
    .select('*')
    .order('full_name')

  return (
    <>
      <Header title="Öğrenciler" subtitle={`${students?.length ?? 0} öğrenci`}>
        <AddStudentSheet />
      </Header>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">
          {!students?.length ? (
            <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in">
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-base font-semibold text-foreground mb-1">Henüz öğrenci yok</p>
              <p className="text-sm text-muted-foreground max-w-xs">İlk öğrencinizi ekleyerek takibi başlatın</p>
            </div>
          ) : (
            <div className="animate-scale-in">
              <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />
                <CardContent className="p-0">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/30 bg-muted/20">
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Ad Soyad</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Telefon</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Veli</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Veli Telefon</th>
                        <th className="text-left px-6 py-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Kayıt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {students.map((student, index) => (
                        <tr key={student.id} className="hover:bg-muted/20 transition-colors" style={{ animationDelay: `${index * 30}ms` }}>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xs font-bold text-primary shrink-0 shadow-sm">
                                {student.full_name.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-semibold text-foreground">{student.full_name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-muted-foreground hidden sm:table-cell">
                            {student.phone ?? <span className="text-muted-foreground/30">—</span>}
                          </td>
                          <td className="px-6 py-3.5 text-muted-foreground hidden md:table-cell">
                            {student.parent_name ?? <span className="text-muted-foreground/30">—</span>}
                          </td>
                          <td className="px-6 py-3.5 text-muted-foreground hidden md:table-cell">
                            {student.parent_phone ?? <span className="text-muted-foreground/30">—</span>}
                          </td>
                          <td className="px-6 py-3.5 hidden lg:table-cell">
                            <Badge variant="secondary" className="text-[10px] font-semibold">
                              {new Date(student.created_at).toLocaleDateString('tr-TR')}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
