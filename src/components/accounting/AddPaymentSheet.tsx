'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export type PaymentMethod = 'cash' | 'credit_card' | 'bank_transfer' | 'other'

interface Enrollment {
    student_id: string
    student_name: string
    course_id: string
    course_name: string
    price: number
}

interface Props {
    enrollments: Enrollment[]
}

const PAYMENT_METHODS = [
    { id: 'cash', label: 'Nakit', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'credit_card', label: 'Kredi Kartı', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
    { id: 'bank_transfer', label: 'Havale / EFT', icon: 'M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z' },
    { id: 'other', label: 'Diğer', icon: 'M5 12h14M12 5l7 7-7 7' },
]

export default function AddPaymentSheet({ enrollments }: Props) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [studentId, setStudentId] = useState('')
    const [courseId, setCourseId] = useState('')
    const [amount, setAmount] = useState('')
    const [paymentType, setPaymentType] = useState<PaymentMethod>('cash')
    const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])
    const [receipt, setReceipt] = useState('')
    const [notes, setNotes] = useState('')

    // Unique students from enrollments
    const students = Array.from(new Map(enrollments.map(e => [e.student_id, { id: e.student_id, name: e.student_name }])).values())
        .sort((a, b) => a.name.localeCompare(b.name))

    // Courses for selected student
    const studentCourses = enrollments.filter(e => e.student_id === studentId)

    // Auto-fill course and price if only 1 course
    function handleStudentChange(sid: string) {
        setStudentId(sid)
        const courses = enrollments.filter(e => e.student_id === sid)
        if (courses.length === 1) {
            setCourseId(courses[0].course_id)
            if (!amount) setAmount(courses[0].price.toString())
        } else {
            setCourseId('')
        }
    }

    function handleCourseChange(cid: string) {
        setCourseId(cid)
        const course = studentCourses.find(c => c.course_id === cid)
        if (course && !amount) {
            setAmount(course.price.toString())
        }
    }

    function reset() {
        setStudentId('')
        setCourseId('')
        setAmount('')
        setPaymentType('cash')
        setPaymentDate(new Date().toISOString().split('T')[0])
        setReceipt('')
        setNotes('')
        setError(null)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!studentId || !courseId || !amount || parseFloat(amount) <= 0) {
            setError('Lütfen zorunlu alanları doldurun ve geçerli bir tutar girin.')
            return
        }

        setError(null)
        setLoading(true)

        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            router.push('/login')
            return
        }

        const { error: err } = await supabase.from('payments').insert({
            student_id: studentId,
            course_id: courseId,
            amount: parseFloat(amount),
            payment_type: paymentType,
            payment_date: paymentDate,
            receipt_number: receipt || null,
            notes: notes || null,
            created_by: user.id,
        })

        if (err) {
            setError('Ödeme kaydedilemedi: ' + err.message)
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
            <Button onClick={() => setOpen(true)} className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg shadow-emerald-500/25">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Ödeme Al
            </Button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => { setOpen(false); reset() }}>
                    {/* Backdrop with blur */}
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-md" />

                    {/* Modal */}
                    <div
                        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/30 bg-card shadow-2xl shadow-black/25 animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Gradient bar */}
                        <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-300" />

                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-border/30 bg-muted/10">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center">
                                    <svg className="w-4.5 h-4.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-foreground text-sm">Yeni Ödeme Al</h3>
                                    <p className="text-[11px] text-muted-foreground">Öğrenci ve tutar bilgilerini girin</p>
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

                            {/* Öğrenci ve Kurs Seçimi */}
                            <div className="p-4 rounded-2xl bg-gradient-to-br from-muted/50 to-muted/20 border border-border/30 space-y-4">
                                <p className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-md bg-emerald-500/10 flex items-center justify-center">
                                        <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                    Kimden / Hangi Kurs?
                                </p>

                                <div className="space-y-3">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="student" className="text-xs font-semibold">Öğrenci Seçin <span className="text-destructive">*</span></Label>
                                        <select
                                            id="student"
                                            value={studentId}
                                            onChange={(e) => handleStudentChange(e.target.value)}
                                            className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            required
                                        >
                                            <option value="">-- Öğrenci Seç --</option>
                                            {students.map(s => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {studentId && (
                                        <div className="space-y-1.5 animate-slide-up">
                                            <Label htmlFor="course" className="text-xs font-semibold">Kurs Seçin <span className="text-destructive">*</span></Label>
                                            <select
                                                id="course"
                                                value={courseId}
                                                onChange={(e) => handleCourseChange(e.target.value)}
                                                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:opacity-50"
                                                required
                                            >
                                                <option value="">-- Kurs Seç --</option>
                                                {studentCourses.map(c => (
                                                    <option key={c.course_id} value={c.course_id}>{c.course_name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Tutar & Tarih */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="amount" className="text-xs font-semibold">Tutar (₺) <span className="text-destructive">*</span></Label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                            <span className="text-muted-foreground sm:text-sm">₺</span>
                                        </div>
                                        <Input
                                            id="amount" type="number" step="0.01" min="0.01" value={amount}
                                            onChange={(e) => setAmount(e.target.value)} required
                                            placeholder="0.00" className="pl-7 h-11 bg-background"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="paymentDate" className="text-xs font-semibold">Ödeme Tarihi <span className="text-destructive">*</span></Label>
                                    <Input
                                        id="paymentDate" type="date" value={paymentDate}
                                        onChange={(e) => setPaymentDate(e.target.value)} required
                                        className="h-11 bg-background"
                                    />
                                </div>
                            </div>

                            {/* Ödeme Türü Seçici */}
                            <div className="space-y-2">
                                <Label className="text-xs font-semibold">Ödeme Yöntemi <span className="text-destructive">*</span></Label>
                                <div className="grid grid-cols-4 gap-2">
                                    {PAYMENT_METHODS.map(method => {
                                        const isActive = paymentType === method.id
                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                onClick={() => setPaymentType(method.id as PaymentMethod)}
                                                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all ${isActive
                                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                                                        : 'bg-muted/30 border-border/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                                                    }`}
                                            >
                                                <svg className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-muted-foreground/50'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isActive ? 2 : 1.5} d={method.icon} />
                                                </svg>
                                                <span className="text-[10px] font-semibold text-center leading-tight">{method.label}</span>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Ek Bilgiler (Makbuz & Not) */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="receipt" className="text-xs font-semibold">Makbuz / Fiş No</Label>
                                    <Input id="receipt" type="text" value={receipt} onChange={(e) => setReceipt(e.target.value)}
                                        placeholder="Opsiyonel" className="h-10 text-xs bg-background" />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="notes" className="text-xs font-semibold">Açıklama</Label>
                                    <Input id="notes" type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Not eklenebilir..." className="h-10 text-xs bg-background" />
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
                                <Button type="submit" disabled={loading} className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20">
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            Kaydediliyor...
                                        </span>
                                    ) : 'Ödemeyi Kaydet'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
