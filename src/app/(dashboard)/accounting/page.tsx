import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Header from '@/components/layout/Header'
import AddPaymentSheet from '@/components/accounting/AddPaymentSheet'
import TeacherEarningsCalculator from '@/components/accounting/TeacherEarningsCalculator'
import { Badge } from '@/components/ui/badge'

type EnrollmentRow = {
  student_id: string
  course_id: string
  student: { id: string; full_name: string }[] | null
  course: { id: string; title: string; price_per_session: number }[] | null
}

const PAYMENT_TYPE_LABELS: Record<string, string> = {
    cash: 'Nakit',
    credit_card: 'Kredi Kartı',
    bank_transfer: 'Havale / EFT',
    other: 'Diğer',
}

const PAYMENT_TYPE_COLORS: Record<string, string> = {
    cash: 'text-emerald-700 bg-emerald-500/10 border-emerald-500/20',
    credit_card: 'text-blue-700 bg-blue-500/10 border-blue-500/20',
    bank_transfer: 'text-violet-700 bg-violet-500/10 border-violet-500/20',
    other: 'text-muted-foreground bg-muted/50 border-border/50',
}

export default async function AccountingPage() {
    const supabase = await createClient()

    // Rol kontrolü — sadece admin ve accounting erişebilir
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('users').select('role').eq('id', user!.id).single()
    if (profile?.role === 'teacher') redirect('/')

    // Tüm ödemeleri çek
    const { data: paymentsData } = await supabase
        .from('payments')
        .select('id, amount, payment_date, payment_type, receipt_number, notes, student:students(full_name), course:courses(title)')
        .order('payment_date', { ascending: false })
        .order('created_at', { ascending: false })

    const payments = paymentsData || []

    // Toplam Gelir ve Bu Ayki Gelir Hesaplama
    const currentDate = new Date()
    const currentMonth = currentDate.getMonth()
    const currentYear = currentDate.getFullYear()

    let totalRevenue = 0
    let monthlyRevenue = 0

    payments.forEach((payment) => {
        totalRevenue += Number(payment.amount)
        const pDate = new Date(payment.payment_date)
        if (pDate.getMonth() === currentMonth && pDate.getFullYear() === currentYear) {
            monthlyRevenue += Number(payment.amount)
        }
    })

    // Kayıtları çek (Yeni ödeme formu için)
    const { data: activeEnrollments } = await supabase
        .from('course_students')
        .select('student_id, course_id, student:students(id, full_name), course:courses(id, title, price_per_session)')
        .eq('is_active', true)

    const enrollmentsList = (activeEnrollments as EnrollmentRow[] || []).map((e) => ({
        student_id: e.student_id,
        student_name: e.student?.[0]?.full_name || 'Bilinmiyor',
        course_id: e.course_id,
        course_name: e.course?.[0]?.title || 'Bilinmiyor',
        price: Number(e.course?.[0]?.price_per_session || 0),
    }))

    return (
        <>
            <Header title="Muhasebe" subtitle="Ödemeler ve finansal durum" />

            <div className="flex-1 overflow-y-auto">
                <div className="p-6 lg:p-8 space-y-6 max-w-6xl">

                    {/* Aksiyon Bar */}
                    <div className="flex justify-between items-center animate-scale-in">
                        <h2 className="text-lg font-bold text-foreground">Ödeme Yönetimi</h2>
                        <AddPaymentSheet enrollments={enrollmentsList} />
                    </div>

                    {/* İstatistik Kartları */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 animate-slide-up delay-100 opacity-0">

                        {/* Bu Ayki Gelir */}
                        <div className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm p-6 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-500">
                            <div className="h-1 absolute top-0 left-0 right-0 bg-gradient-to-r from-emerald-500 to-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Bu Ayki Gelir</p>
                                    <h3 className="text-3xl font-black text-foreground tabular-nums tracking-tight">
                                        {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(monthlyRevenue)}
                                    </h3>
                                </div>
                                <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 text-emerald-600 shadow-inner group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                                <span className="flex w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                Güncel ay işlemleri
                            </p>
                        </div>

                        {/* Toplam Gelir */}
                        <div className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm p-6 shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all duration-500">
                            <div className="h-1 absolute top-0 left-0 right-0 bg-gradient-to-r from-primary to-primary/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Toplam Gelir</p>
                                    <h3 className="text-3xl font-black text-foreground tabular-nums tracking-tight">
                                        {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(totalRevenue)}
                                    </h3>
                                </div>
                                <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary shadow-inner group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground font-medium">Toplam {payments.length} adet işlem</p>
                        </div>

                        {/* İşlem Sayısı / Raporlar Butonu */}
                        <div className="group relative overflow-hidden rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm p-6 shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col justify-center">
                            <div className="w-14 h-14 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/10 transition-colors">
                                <svg className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <p className="text-sm font-semibold text-center text-foreground mb-1">Detaylı Raporlar</p>
                            <p className="text-xs text-center text-muted-foreground">Tüm finansal verileri dışa aktarın ve inceleyin</p>
                        </div>

                    </div>

                    {/* Son Ödemeler Tablosu */}
                    <div className="animate-slide-up delay-200 opacity-0 relative overflow-hidden rounded-2xl border border-border/40 bg-card/80 backdrop-blur-sm shadow-xl shadow-black/5">
                        <div className="h-1.5 bg-gradient-to-r from-[oklch(0.49_0.24_264)] via-[oklch(0.55_0.22_264)] to-[oklch(0.65_0.18_264)]" />

                        <div className="px-6 py-5 border-b border-border/30 bg-muted/10">
                            <h3 className="text-sm font-bold text-foreground">Son İşlemler</h3>
                            <p className="text-xs text-muted-foreground mt-0.5">En son alınan ödemelerin listesi</p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-[11px] font-bold text-muted-foreground uppercase bg-muted/30 tracking-wider">
                                    <tr>
                                        <th scope="col" className="px-6 py-4">Tarih</th>
                                        <th scope="col" className="px-6 py-4">Öğrenci & Kurs</th>
                                        <th scope="col" className="px-6 py-4 text-center">Yöntem</th>
                                        <th scope="col" className="px-6 py-4 text-right">Tutar</th>
                                        <th scope="col" className="px-6 py-4 rounded-tr-lg">Detay</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/30">
                                    {payments.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center">
                                                <div className="mx-auto w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center mb-3">
                                                    <svg className="w-6 h-6 text-muted-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                </div>
                                                <p className="text-sm font-medium text-muted-foreground">Henüz ödeme kaydı bulunmuyor.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        payments.map((payment, i) => {
                                            const pStudent = payment.student as any
                                            const pCourse = payment.course as any
                                            const studentName = (Array.isArray(pStudent) ? pStudent[0]?.full_name : pStudent?.full_name) || '-'
                                            const courseName = (Array.isArray(pCourse) ? pCourse[0]?.title : pCourse?.title) || '-'

                                            return (
                                                <tr key={payment.id} className="group hover:bg-muted/20 transition-colors" style={{ animationDelay: `${i * 30}ms` }}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-xs font-semibold text-foreground/80">{payment.payment_date}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-semibold text-foreground">{studentName}</p>
                                                        <p className="text-[11px] text-muted-foreground font-medium mt-0.5">{courseName}</p>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wider ${PAYMENT_TYPE_COLORS[payment.payment_type] || PAYMENT_TYPE_COLORS.other}`}>
                                                            {PAYMENT_TYPE_LABELS[payment.payment_type] || 'Diğer'}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-4 text-right whitespace-nowrap">
                                                        <span className="text-sm font-bold text-foreground">
                                                            {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(payment.amount)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex flex-col gap-0.5 justify-center">
                                                            {payment.receipt_number ? (
                                                                <span className="text-[10px] text-muted-foreground font-medium bg-muted/50 px-2 py-0.5 rounded-md inline-block max-w-[120px] truncate" title={payment.receipt_number}>
                                                                    Fiş: {payment.receipt_number}
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] text-muted-foreground/50">-</span>
                                                            )}
                                                            {payment.notes && (
                                                                <span className="text-[10px] text-muted-foreground truncate max-w-[120px]" title={payment.notes}>
                                                                    {payment.notes}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Öğretmen Kazanç Hesaplama Sistemi */}
                    <div className="pt-6">
                        <TeacherEarningsCalculator />
                    </div>

                </div>
            </div>
        </>
    )
}
