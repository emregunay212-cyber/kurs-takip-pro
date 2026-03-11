'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Teacher {
    id: string
    full_name: string
}

interface CalculationDetail {
    courseTitle: string
    date: string
    weekNumber: number
    presentCount: number
}

export default function TeacherEarningsCalculator() {
    const [teachers, setTeachers] = useState<Teacher[]>([])
    const [selectedTeacher, setSelectedTeacher] = useState('')
    const [startDate, setStartDate] = useState(() => {
        const d = new Date()
        d.setDate(1)
        return d.toISOString().split('T')[0]
    })
    const [endDate, setEndDate] = useState(() => {
        const d = new Date()
        return d.toISOString().split('T')[0]
    })
    const [unitPrice, setUnitPrice] = useState('100')

    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<{
        totalEarnings: number;
        totalPresent: number;
        details: CalculationDetail[];
    } | null>(null)

    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function loadTeachers() {
            const supabase = createClient()
            const { data } = await supabase.from('users').select('id, full_name').eq('role', 'teacher').order('full_name')
            if (data) setTeachers(data)
        }
        loadTeachers()
    }, [])

    async function handleCalculate(e: React.FormEvent) {
        e.preventDefault()
        if (!selectedTeacher || !startDate || !endDate || !unitPrice) {
            setError('Lütfen tüm alanları doldurun.')
            return
        }

        setError(null)
        setLoading(true)
        setResult(null)

        const price = parseFloat(unitPrice)
        const supabase = createClient()

        try {
            // 1. Get courses for this teacher
            const { data: courses, error: courseErr } = await supabase
                .from('courses')
                .select('id, title')
                .eq('teacher_id', selectedTeacher)

            if (courseErr) throw courseErr
            if (!courses || courses.length === 0) {
                setResult({ totalEarnings: 0, totalPresent: 0, details: [] })
                setLoading(false)
                return
            }

            const courseMap = new Map(courses.map(c => [c.id, c.title]))
            const courseIds = courses.map(c => c.id)

            // 2. Get weeks for these courses in date range
            const { data: weeks, error: weekErr } = await supabase
                .from('weeks')
                .select('id, course_id, date, week_number')
                .in('course_id', courseIds)
                .gte('date', startDate)
                .lte('date', endDate)
                .order('date', { ascending: true })

            if (weekErr) throw weekErr
            if (!weeks || weeks.length === 0) {
                setResult({ totalEarnings: 0, totalPresent: 0, details: [] })
                setLoading(false)
                return
            }

            const weekIds = weeks.map(w => w.id)
            const weekMap = new Map(weeks.map(w => [w.id, w]))

            // 3. Get attendance for these weeks
            const { data: attendances, error: attErr } = await supabase
                .from('attendance')
                .select('id, week_id')
                .in('week_id', weekIds)
                .eq('status', 'present')

            if (attErr) throw attErr

            const attendanceCountByWeek = new Map<string, number>()
            attendances?.forEach(a => {
                attendanceCountByWeek.set(a.week_id, (attendanceCountByWeek.get(a.week_id) || 0) + 1)
            })

            // 4. Compile results
            let totalPresent = 0
            const details: CalculationDetail[] = []

            for (const week of weeks) {
                const count = attendanceCountByWeek.get(week.id) || 0
                if (count > 0) {
                    totalPresent += count
                    details.push({
                        courseTitle: courseMap.get(week.course_id) || '',
                        date: week.date,
                        weekNumber: week.week_number,
                        presentCount: count
                    })
                }
            }

            setResult({
                totalPresent,
                totalEarnings: totalPresent * price,
                details
            })

        } catch (err: any) {
            console.error(err)
            setError('Hesaplama sırasında bir hata oluştu: ' + err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-card/80 backdrop-blur-sm border border-border/40 rounded-2xl overflow-hidden shadow-sm animate-slide-up delay-300">
            <div className="h-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />
            <div className="p-6 lg:p-8 space-y-6">

                {/* Başlık */}
                <div>
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                            <svg className="w-5 h-5 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                            </svg>
                        </div>
                        Kazanç Hesaplama
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1 text-balance">
                        Öğrenci bazlı ders katılımına ("Geldi") göre öğretmen hakedişlerini hesaplayın.
                    </p>
                </div>

                <form onSubmit={handleCalculate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="space-y-2 md:col-span-1">
                        <Label htmlFor="teacher" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Öğretmen Seçin</Label>
                        <select
                            id="teacher"
                            title="Öğretmen Seçimi"
                            value={selectedTeacher}
                            onChange={(e) => setSelectedTeacher(e.target.value)}
                            className="flex h-11 w-full rounded-xl border border-input bg-background/50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 transition-shadow"
                            required
                        >
                            <option value="">Öğretmen bulunamadı</option>
                            {teachers.map(t => (
                                <option key={t.id} value={t.id}>{t.full_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="sDate" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Başlangıç Tarihi</Label>
                        <Input id="sDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="h-11 bg-background/50 focus-visible:ring-violet-500" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="eDate" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bitiş Tarihi</Label>
                        <Input id="eDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required className="h-11 bg-background/50 focus-visible:ring-violet-500" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="price" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Birim Ücret (TL)</Label>
                        <Input id="price" type="number" step="0.01" min="0" value={unitPrice} onChange={e => setUnitPrice(e.target.value)} required className="h-11 bg-background/50 focus-visible:ring-violet-500" placeholder="Örn: 100" />
                    </div>

                    <div className="md:col-span-4 mt-2">
                        <Button type="submit" disabled={loading} className="w-full md:w-auto md:ml-auto md:px-10 h-11 bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/25 transition-all text-sm font-bold flex float-right gap-2">
                            {loading ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Hesaplanıyor...
                                </>
                            ) : 'Hesapla'}
                        </Button>
                        <div className="clear-both" />
                    </div>
                </form>

                {error && (
                    <div className="flex items-center gap-2.5 rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive animate-scale-in">
                        <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        {error}
                    </div>
                )}

                {result && (
                    <div className="animate-scale-in pt-6 border-t border-border/40">
                        <h3 className="text-lg font-bold text-foreground mb-4">Hesaplama Sonucu</h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                            <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/10 to-transparent border border-violet-500/20">
                                <p className="text-xs font-bold text-violet-600 uppercase tracking-wider mb-1">Toplam Öğrenci Katılımı</p>
                                <div className="text-3xl font-black text-foreground">{result.totalPresent} <span className="text-lg font-semibold text-muted-foreground">kişi</span></div>
                                <p className="text-[11px] text-muted-foreground mt-1">Sadece &quot;Geldi&quot; işaretliler baz alındı</p>
                            </div>
                            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20">
                                <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Özet Hakediş Tutarı</p>
                                <div className="text-3xl font-black text-foreground">
                                    {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(result.totalEarnings)}
                                </div>
                                <p className="text-[11px] text-muted-foreground mt-1">({result.totalPresent} katılım × {unitPrice} ₺)</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                </svg>
                                Katılım Detayları
                            </h4>

                            {result.details.length === 0 ? (
                                <div className="p-4 rounded-xl bg-muted/30 border border-border/30 text-sm text-muted-foreground text-center">
                                    Bu tarih aralığında herhangi bir ders kaydı bulunamadı.
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-xl border border-border/40 bg-background/50">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-[11px] font-bold text-muted-foreground uppercase bg-muted/30">
                                            <tr>
                                                <th className="px-4 py-3">Tarih</th>
                                                <th className="px-4 py-3">Kurs</th>
                                                <th className="px-4 py-3">Hafta</th>
                                                <th className="px-4 py-3 text-right">Katılan Öğrenci</th>
                                                <th className="px-4 py-3 text-right">Tutar</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/30">
                                            {result.details.map((detail, idx) => (
                                                <tr key={idx} className="hover:bg-muted/10 transition-colors">
                                                    <td className="px-4 py-3 whitespace-nowrap"><span className="font-medium">{detail.date}</span></td>
                                                    <td className="px-4 py-3">{detail.courseTitle}</td>
                                                    <td className="px-4 py-3">{detail.weekNumber}. Hafta</td>
                                                    <td className="px-4 py-3 text-right font-bold text-violet-600">{detail.presentCount}</td>
                                                    <td className="px-4 py-3 text-right font-bold text-emerald-600">
                                                        {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(detail.presentCount * parseFloat(unitPrice))}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                    </div>
                )}

            </div>
        </div>
    )
}
