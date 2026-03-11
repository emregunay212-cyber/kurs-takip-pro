'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Header from '@/components/layout/Header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import type { AttendanceStatus } from '@/types'

interface StudentAttendance {
    enrollmentId: string
    studentId: string
    studentName: string
    phone?: string
    status: AttendanceStatus | null
    attendanceId?: string
    note: string
}

const STATUS_CONFIG: Record<AttendanceStatus, { label: string; color: string; bg: string; icon: string }> = {
    present: {
        label: 'Geldi',
        color: 'text-emerald-700',
        bg: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-500/25',
        icon: '✓',
    },
    absent: {
        label: 'Gelmedi',
        color: 'text-red-700',
        bg: 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-sm shadow-red-500/25',
        icon: '✕',
    },
    excused: {
        label: 'İzinli',
        color: 'text-amber-700',
        bg: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-sm shadow-amber-500/25',
        icon: '!',
    },
    holiday: {
        label: 'Tatil',
        color: 'text-blue-700',
        bg: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm shadow-blue-500/25',
        icon: '☆',
    },
}

const ALL_STATUSES: AttendanceStatus[] = ['present', 'absent', 'excused', 'holiday']

export default function WeeklyAttendancePage({
    params,
}: {
    params: Promise<{ courseId: string; weekId: string }>
}) {
    const router = useRouter()
    const [courseId, setCourseId] = useState('')
    const [weekId, setWeekId] = useState('')
    const [courseTitle, setCourseTitle] = useState('')
    const [weekInfo, setWeekInfo] = useState<{ week_number: number; date: string; is_makeup: boolean } | null>(null)
    const [students, setStudents] = useState<StudentAttendance[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [userId, setUserId] = useState('')

    const loadData = useCallback(async (cId: string, wId: string) => {
        const supabase = createClient()

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { router.push('/login'); return }
        setUserId(user.id)

        // Kurs bilgisi
        const { data: course } = await supabase.from('courses').select('title').eq('id', cId).single()
        setCourseTitle(course?.title ?? '')

        // Hafta bilgisi
        const { data: week } = await supabase.from('weeks').select('week_number, date, is_makeup').eq('id', wId).single()
        setWeekInfo(week)

        // Kayıtlı öğrenciler
        const { data: enrollments } = await supabase
            .from('course_students')
            .select('id, student_id, student:students(id, full_name, phone)')
            .eq('course_id', cId)
            .eq('is_active', true)
            .order('enrollment_date', { ascending: true })

        // Mevcut yoklama kayıtları
        const { data: existingAttendance } = await supabase
            .from('attendance')
            .select('id, student_id, status, note')
            .eq('week_id', wId)

        const attendanceMap: Record<string, { id: string; status: AttendanceStatus; note: string }> = {}
        existingAttendance?.forEach(a => {
            attendanceMap[a.student_id] = { id: a.id, status: a.status as AttendanceStatus, note: a.note || '' }
        })

        const studentList: StudentAttendance[] = (enrollments ?? []).map(enrollment => {
            const student = enrollment.student as unknown as { id: string; full_name: string; phone?: string }
            const existing = attendanceMap[student.id]
            return {
                enrollmentId: enrollment.id,
                studentId: student.id,
                studentName: student.full_name,
                phone: student.phone,
                status: existing?.status ?? null,
                attendanceId: existing?.id,
                note: existing?.note ?? '',
            }
        })

        setStudents(studentList)
        setLoading(false)
    }, [router])

    useEffect(() => {
        params.then(({ courseId: cId, weekId: wId }) => {
            setCourseId(cId)
            setWeekId(wId)
            loadData(cId, wId)
        })
    }, [params, loadData])

    function setStatus(studentId: string, status: AttendanceStatus) {
        setStudents(prev =>
            prev.map(s =>
                s.studentId === studentId
                    ? { ...s, status: s.status === status ? null : status }
                    : s
            )
        )
        setSaved(false)
    }

    function markAllPresent() {
        setStudents(prev => prev.map(s => ({ ...s, status: 'present' as AttendanceStatus })))
        setSaved(false)
    }

    async function handleSave() {
        setSaving(true)
        const supabase = createClient()

        for (const student of students) {
            if (student.status === null) continue

            if (student.attendanceId) {
                // Güncelle
                await supabase
                    .from('attendance')
                    .update({
                        status: student.status,
                        note: student.note || null,
                        recorded_by: userId,
                    })
                    .eq('id', student.attendanceId)
            } else {
                // Yeni ekle
                const { data } = await supabase
                    .from('attendance')
                    .insert({
                        week_id: weekId,
                        student_id: student.studentId,
                        status: student.status,
                        note: student.note || null,
                        recorded_by: userId,
                    })
                    .select('id')
                    .single()

                if (data) {
                    setStudents(prev =>
                        prev.map(s =>
                            s.studentId === student.studentId ? { ...s, attendanceId: data.id } : s
                        )
                    )
                }
            }
        }

        setSaving(false)
        setSaved(true)
    }

    const markedCount = students.filter(s => s.status !== null).length
    const presentCount = students.filter(s => s.status === 'present').length
    const absentCount = students.filter(s => s.status === 'absent').length

    if (loading) {
        return (
            <>
                <Header title="Yoklama" subtitle="Yükleniyor..." />
                <div className="flex-1 flex items-center justify-center">
                    <svg className="animate-spin w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                </div>
            </>
        )
    }

    return (
        <>
            <Header title={`${weekInfo?.week_number}. Hafta Yoklama`} subtitle={`${courseTitle} • ${weekInfo?.date}`}>
                <Link
                    href={`/attendance?courseId=${courseId}`}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Geri
                </Link>
            </Header>

            <div className="flex-1 overflow-y-auto">
                <div className="p-6 lg:p-8 space-y-6 max-w-3xl">

                    {/* Özet Bar */}
                    <div className="animate-scale-in">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card/80 backdrop-blur-sm border border-border/40">
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                <span className="text-xs font-semibold text-foreground">{presentCount} Geldi</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card/80 backdrop-blur-sm border border-border/40">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                                <span className="text-xs font-semibold text-foreground">{absentCount} Gelmedi</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card/80 backdrop-blur-sm border border-border/40">
                                <span className="text-xs font-semibold text-muted-foreground">{markedCount}/{students.length} işaretlendi</span>
                            </div>
                            <div className="ml-auto">
                                <button
                                    onClick={markAllPresent}
                                    className="text-xs font-semibold text-primary hover:text-primary/80 transition px-3 py-2 rounded-lg hover:bg-primary/5"
                                >
                                    Tümünü Geldi İşaretle
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Öğrenci Listesi */}
                    <div className="animate-slide-up delay-100 opacity-0">
                        <Card className="overflow-hidden border-border/40 bg-card/80 backdrop-blur-sm">
                            <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-300" />

                            {students.length === 0 ? (
                                <div className="py-16 text-center">
                                    <p className="text-sm text-muted-foreground">Bu kursa kayıtlı öğrenci yok</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-border/30">
                                    {students.map((student, index) => (
                                        <div key={student.studentId} className="px-5 py-4" style={{ animationDelay: `${index * 30}ms` }}>
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-300
                            ${student.status
                                                            ? STATUS_CONFIG[student.status].bg
                                                            : 'bg-gradient-to-br from-muted/60 to-muted/30 text-muted-foreground'
                                                        }
                          `}>
                                                        {student.status
                                                            ? STATUS_CONFIG[student.status].icon
                                                            : student.studentName.charAt(0).toUpperCase()
                                                        }
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-foreground">{student.studentName}</p>
                                                        {student.phone && (
                                                            <p className="text-xs text-muted-foreground">{student.phone}</p>
                                                        )}
                                                    </div>
                                                </div>
                                                {student.status && (
                                                    <Badge variant="secondary" className={`text-[10px] font-semibold ${STATUS_CONFIG[student.status].color}`}>
                                                        {STATUS_CONFIG[student.status].label}
                                                    </Badge>
                                                )}
                                            </div>

                                            {/* Status Buttons */}
                                            <div className="flex gap-2 ml-[52px]">
                                                {ALL_STATUSES.map((status) => {
                                                    const config = STATUS_CONFIG[status]
                                                    const isActive = student.status === status
                                                    return (
                                                        <button
                                                            key={status}
                                                            onClick={() => setStatus(student.studentId, status)}
                                                            className={`
                                flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-200 border
                                ${isActive
                                                                    ? `${config.bg} border-transparent`
                                                                    : 'bg-muted/30 border-border/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                                                                }
                              `}
                                                        >
                                                            {config.label}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Kaydet Butonu */}
                    {students.length > 0 && (
                        <div className="animate-slide-up delay-200 opacity-0 sticky bottom-6">
                            <Button
                                onClick={handleSave}
                                disabled={saving || markedCount === 0}
                                className="w-full h-12 text-sm font-semibold shadow-lg shadow-primary/20"
                            >
                                {saving ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Kaydediliyor...
                                    </span>
                                ) : saved ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Kaydedildi!
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Yoklamayı Kaydet ({markedCount}/{students.length})
                                    </span>
                                )}
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}
