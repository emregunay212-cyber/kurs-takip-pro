# Kurs Takip Pro — Uygulama Planı

## Tamamlanan

### SQL Migration Düzeltmeleri (`supabase/migrations/001_initial_schema.sql`)
1. **`weeks` tablosu** — `unique (course_id, week_number)` kaldırıldı, yerine partial unique index eklendi:
   ```sql
   CREATE UNIQUE INDEX weeks_course_week_unique
     ON public.weeks (course_id, week_number)
     WHERE is_makeup = false;
   ```
   Telafi dersleri artık aynı `week_number`'a sahip olabilir.

2. **`users` RLS policy** — `for all` çakışması giderildi:
   - `for select` → kendi profil veya admin
   - `for insert` → sadece admin
   - `for update` → sadece admin
   - `for delete` → sadece admin

3. **`handle_new_user` trigger** — Güvenli rol ataması:
   ```sql
   CASE WHEN role IN ('teacher','admin','accounting') THEN role ELSE 'teacher' END
   ```

---

## Yapılacaklar (Sıradaki Oturum)

### 1. Öğretmen Kayıt Sayfası
**Yeni dosya:** `src/app/(auth)/register/page.tsx`
- Client component
- Alanlar: Ad Soyad, E-posta, Şifre (min 6 karakter)
- POST `/api/auth/register` çağırır
- Başarıda `/login` yönlendirir

### 2. Güvenli Kayıt API'si
**Yeni dosya:** `src/app/api/auth/register/route.ts`
- Public endpoint (auth gerektirmez)
- `role` her zaman `'teacher'` — client'tan gelen role kabul edilmez
- `adminClient.auth.admin.createUser({ email, password, email_confirm: true })`
- `public.users` tablosuna `role='teacher'` ile upsert

### 3. Login Sayfası Güncellemesi
**Değiştirilecek:** `src/app/(auth)/login/page.tsx`
- "Hesabınız yok mu? Kayıt olun →" linki eklenecek → `/register`

### 4. Middleware Güncellemesi
**Değiştirilecek:** `src/proxy.ts`
- `PUBLIC_ROUTES = ['/login', '/register']` yapılacak

### 5. Admin Kullanıcı Listesi — Düzenleme UI
**Değiştirilecek:** `src/app/(dashboard)/admin/users/page.tsx`
- Her satıra ✏️ (EditUserSheet) ve 🔴 (DeactivateButton) eklenecek

### 6. EditUserSheet Bileşeni
**Yeni dosya:** `src/components/admin/EditUserSheet.tsx`
- Client component
- Alanlar: Ad Soyad, E-posta, Yeni Şifre (opsiyonel)
- PUT `/api/admin/users/[id]` çağırır (API zaten hazır)
- Başarıda `router.refresh()`

### 7. DeactivateButton Bileşeni
**Yeni dosya:** `src/components/admin/DeactivateButton.tsx`
- Client component
- Confirm dialog
- DELETE `/api/admin/users/[id]` çağırır (soft delete, API zaten hazır)
- Başarıda `router.refresh()`

---

## Mevcut Hazır API'ler (Değiştirilmeyecek)

| Endpoint | Method | İşlev |
|----------|--------|-------|
| `/api/admin/users` | GET | Kullanıcı listele (admin only) |
| `/api/admin/users` | POST | Yeni kullanıcı (admin only) |
| `/api/admin/users/[id]` | PUT | email/full_name/şifre güncelle (admin only) |
| `/api/admin/users/[id]` | DELETE | Soft deactivate (admin only) |

---

## Admin Hesabı
- **E-posta:** admin@gmail.com
- **Şifre:** 123456
- Supabase'de zaten oluşturulmuş, değiştirilmeyecek.
