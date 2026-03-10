# Kurs Takip Pro — Proje Planı

## Teknoloji Yığını

| Katman | Teknoloji |
|--------|-----------|
| Frontend | Next.js 14 (App Router) |
| Stil | Tailwind CSS |
| Mobil | PWA (Progressive Web App) |
| Backend | Supabase (PostgreSQL + Auth + Storage) |
| Deploy | Vercel (Frontend) + Supabase Cloud |

---

## Kullanıcı Rolleri

| Rol | Yetki |
|-----|-------|
| **Öğretmen** | Kurs oluştur/düzenle, yoklama al, öğrenci yönet, raporlar |
| **Admin** | Tüm sistemi yönet, kullanıcı ekle/sil, tüm raporlar |
| **Muhasebe** | Ödeme takibi, fatura yönetimi, mali raporlar |

---

## Proje Yapısı

```
kurs-takip-pro/
├── app/                         # Next.js App Router
│   ├── (auth)/
│   │   └── login/               # Giriş sayfası
│   ├── (dashboard)/
│   │   ├── layout.tsx           # Sidebar + Header ortak layout
│   │   ├── page.tsx             # Ana dashboard
│   │   ├── courses/             # Kurslar
│   │   ├── attendance/          # Yoklama
│   │   ├── students/            # Öğrenciler
│   │   ├── accounting/          # Muhasebe
│   │   ├── reports/             # Raporlar
│   │   └── admin/               # Admin paneli
├── components/
│   ├── ui/                      # Temel UI bileşenleri
│   ├── layout/                  # Sidebar, Header, Navbar
│   ├── courses/                 # Kurs kartları, formlar
│   ├── attendance/              # Yoklama tablosu
│   └── accounting/              # Muhasebe bileşenleri
├── lib/
│   ├── supabase/                # Supabase client + helpers
│   └── utils/                   # Yardımcı fonksiyonlar
├── hooks/                       # Custom React hooks
├── types/                       # TypeScript tipleri
└── public/                      # Statik dosyalar + PWA manifest
```

---

## Veritabanı Şeması (Supabase / PostgreSQL)

### `users`
```sql
id, email, full_name, role (teacher | admin | accounting),
avatar_url, created_at, is_active
```

### `courses`
```sql
id, teacher_id, title, description, start_date, end_date,
day_of_week, time_slot, capacity, price_per_session, created_at
```

### `students`
```sql
id, full_name, email, phone, parent_name, parent_phone,
birth_date, created_at
```

### `course_students`
```sql
id, course_id, student_id, enrollment_date, is_active
```

### `weeks`
```sql
id, course_id, week_number, date, is_makeup, original_week_id, notes
```

### `attendance`
```sql
id, week_id, student_id, status (present | absent | excused | holiday),
note, recorded_by, recorded_at
```

### `payments`
```sql
id, student_id, course_id, amount, payment_date, payment_type,
receipt_number, notes, created_by
```

---

## Sayfa Listesi

### Auth
- `/login` — Giriş (email + şifre)

### Dashboard (Ortak)
- `/` — Ana sayfa (rol bazlı istatistikler)

### Öğretmen
- `/courses` — Kurs listesi
- `/courses/new` — Yeni kurs oluştur
- `/courses/[id]` — Kurs detayı + öğrenci listesi
- `/attendance` — Yoklama al
- `/attendance/[courseId]/[weekId]` — Haftalık yoklama
- `/reports` — Raporlar ve yazdır

### Admin
- `/admin/users` — Kullanıcı yönetimi
- `/admin/courses` — Tüm kurslar
- `/admin/reports` — Genel raporlar

### Muhasebe
- `/accounting` — Ödeme genel bakış
- `/accounting/payments` — Ödeme listesi
- `/accounting/invoices` — Faturalar

---

## Geliştirme Aşamaları

### Faz 1 — Temel Altyapı
- [ ] Next.js projesi kurulumu
- [ ] Tailwind CSS konfigürasyonu
- [ ] Supabase bağlantısı ve tablolar
- [ ] Auth sistemi (login/logout/session)
- [ ] Layout: Sidebar + Header
- [ ] Route guard (rol bazlı yönlendirme)

### Faz 2 — Kurs ve Öğrenci Yönetimi
- [ ] Kurs CRUD işlemleri
- [ ] Öğrenci CRUD işlemleri
- [ ] Kursa öğrenci ekleme/çıkarma
- [ ] Hafta yönetimi

### Faz 3 — Yoklama Sistemi
- [ ] Haftalık yoklama alma
- [ ] Telafi haftası oluşturma
- [ ] Yoklama geçmişi görüntüleme

### Faz 4 — Muhasebe
- [ ] Ödeme ekleme/düzenleme
- [ ] Aylık özet
- [ ] Fatura yazdırma

### Faz 5 — Raporlar & PWA
- [ ] Devam raporu (öğrenci bazlı)
- [ ] Kurs raporu yazdırma
- [ ] PWA manifest + offline destek
- [ ] Mobil optimizasyon

---

## Mevcut Projeden Farklar

| Özellik | Eski Proje | Kurs Takip Pro |
|---------|-----------|----------------|
| Framework | Vanilla HTML/JS | Next.js 14 |
| Veritabanı | Firebase Firestore | Supabase (PostgreSQL) |
| Auth | Firebase Auth | Supabase Auth |
| Stil | Custom CSS | Tailwind CSS |
| Mobil | Responsive | PWA (kurulabilir) |
| Kod yapısı | Tekil HTML dosyaları | Component mimarisi |
| Type Safety | Yok | TypeScript |
| Muhasebe Rolü | Kısmi | Tam modül |

---

## Başlangıç Komutu

```bash
npx create-next-app@latest kurs-takip-pro \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"
```
