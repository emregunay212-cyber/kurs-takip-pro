// Kurs tarih aralığına göre haftalık ders tarihlerini üretir
export function generateWeekDates(
  startDate: string,
  endDate: string,
  dayOfWeek: number // 0=Pazar, 1=Pazartesi, ..., 6=Cumartesi
): Date[] {
  const dates: Date[] = []
  const start = new Date(startDate)
  const end = new Date(endDate)

  // İlk ders gününü bul
  const current = new Date(start)
  const diff = (dayOfWeek - current.getDay() + 7) % 7
  current.setDate(current.getDate() + diff)

  while (current <= end) {
    dates.push(new Date(current))
    current.setDate(current.getDate() + 7)
  }

  return dates
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

export const DAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
