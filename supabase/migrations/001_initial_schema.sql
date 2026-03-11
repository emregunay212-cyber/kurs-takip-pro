-- ============================================================
-- Kurs Takip Pro — İlk Veritabanı Şeması
-- ============================================================

-- ---- USERS ------------------------------------------------
-- auth.users Supabase tarafından yönetilir.
-- Profil bilgilerini public.users'da tutuyoruz.
create table public.users (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  full_name    text not null,
  role         text not null check (role in ('teacher', 'admin', 'accounting')),
  avatar_url   text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ---- COURSES -----------------------------------------------
create table public.courses (
  id                 uuid primary key default gen_random_uuid(),
  teacher_id         uuid not null references public.users(id) on delete restrict,
  title              text not null,
  description        text,
  start_date         date not null,
  end_date           date not null,
  day_of_week        smallint not null check (day_of_week between 0 and 6),
  time_slot          text not null,     -- örn: "09:00-10:00"
  capacity           integer not null default 20,
  price_per_session  numeric(10,2) not null default 0,
  created_at         timestamptz not null default now()
);

-- ---- STUDENTS ----------------------------------------------
create table public.students (
  id           uuid primary key default gen_random_uuid(),
  full_name    text not null,
  email        text,
  phone        text,
  parent_name  text,
  parent_phone text,
  birth_date   date,
  created_at   timestamptz not null default now()
);

-- ---- COURSE_STUDENTS (Kayıt) --------------------------------
create table public.course_students (
  id               uuid primary key default gen_random_uuid(),
  course_id        uuid not null references public.courses(id) on delete cascade,
  student_id       uuid not null references public.students(id) on delete cascade,
  enrollment_date  date not null default current_date,
  is_active        boolean not null default true,
  unique (course_id, student_id)
);

-- ---- WEEKS -------------------------------------------------
create table public.weeks (
  id               uuid primary key default gen_random_uuid(),
  course_id        uuid not null references public.courses(id) on delete cascade,
  week_number      integer not null,
  date             date not null,
  is_makeup        boolean not null default false,
  original_week_id uuid references public.weeks(id),
  notes            text
);
-- Telafi dersleri (is_makeup=true) aynı week_number'a sahip olabilir;
-- sadece normal dersler için benzersizlik zorunlu.
create unique index weeks_course_week_unique
  on public.weeks (course_id, week_number)
  where is_makeup = false;

-- ---- ATTENDANCE --------------------------------------------
create table public.attendance (
  id          uuid primary key default gen_random_uuid(),
  week_id     uuid not null references public.weeks(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  status      text not null check (status in ('present', 'absent', 'excused', 'holiday')),
  note        text,
  recorded_by uuid not null references public.users(id),
  recorded_at timestamptz not null default now(),
  unique (week_id, student_id)
);

-- ---- PAYMENTS ----------------------------------------------
create table public.payments (
  id             uuid primary key default gen_random_uuid(),
  student_id     uuid not null references public.students(id) on delete restrict,
  course_id      uuid not null references public.courses(id) on delete restrict,
  amount         numeric(10,2) not null,
  payment_date   date not null default current_date,
  payment_type   text not null check (payment_type in ('cash', 'bank_transfer', 'credit_card', 'other')),
  receipt_number text,
  notes          text,
  created_by     uuid not null references public.users(id),
  created_at     timestamptz not null default now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

alter table public.users          enable row level security;
alter table public.courses         enable row level security;
alter table public.students        enable row level security;
alter table public.course_students enable row level security;
alter table public.weeks           enable row level security;
alter table public.attendance      enable row level security;
alter table public.payments        enable row level security;

-- Helper: mevcut kullanıcının rolünü döndürür
create or replace function public.current_user_role()
returns text language sql security definer stable as $$
  select role from public.users where id = auth.uid()
$$;

-- ---- users: herkes kendi profilini görebilir, admin hepsini yönetir
create policy "users: kendi profil okuma"
  on public.users for select
  using (id = auth.uid() or public.current_user_role() = 'admin');

-- Sadece INSERT/UPDATE/DELETE — SELECT zaten üstteki policy ile karşılanıyor.
create policy "users: admin yönetimi"
  on public.users for insert
  with check (public.current_user_role() = 'admin');

create policy "users: admin güncelleme"
  on public.users for update
  using (public.current_user_role() = 'admin');

create policy "users: admin silme"
  on public.users for delete
  using (public.current_user_role() = 'admin');

-- ---- courses: öğretmen kendi kursunu, admin hepsini görür
create policy "courses: okuma"
  on public.courses for select
  using (
    teacher_id = auth.uid()
    or public.current_user_role() in ('admin', 'accounting')
  );

create policy "courses: öğretmen ve admin yönetimi"
  on public.courses for all
  using (
    teacher_id = auth.uid()
    or public.current_user_role() = 'admin'
  );

-- ---- students: tüm giriş yapmış kullanıcılar görebilir, öğretmen/admin değiştirebilir
create policy "students: okuma"
  on public.students for select
  using (auth.uid() is not null);

create policy "students: yazma"
  on public.students for all
  using (public.current_user_role() in ('teacher', 'admin'));

-- ---- course_students: okuma herkese, yazma öğretmen/admin
create policy "course_students: okuma"
  on public.course_students for select
  using (auth.uid() is not null);

create policy "course_students: yazma"
  on public.course_students for all
  using (public.current_user_role() in ('teacher', 'admin'));

-- ---- weeks
create policy "weeks: okuma"
  on public.weeks for select
  using (auth.uid() is not null);

create policy "weeks: yazma"
  on public.weeks for all
  using (public.current_user_role() in ('teacher', 'admin'));

-- ---- attendance
create policy "attendance: okuma"
  on public.attendance for select
  using (auth.uid() is not null);

create policy "attendance: yazma"
  on public.attendance for all
  using (public.current_user_role() in ('teacher', 'admin'));

-- ---- payments: muhasebe/admin yönetir, öğretmen okuyabilir
create policy "payments: okuma"
  on public.payments for select
  using (public.current_user_role() in ('admin', 'accounting', 'teacher'));

create policy "payments: yazma"
  on public.payments for all
  using (public.current_user_role() in ('admin', 'accounting'));

-- ============================================================
-- Trigger: auth.users'dan public.users'a otomatik ekleme
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    -- Geçerli rol değeri yoksa varsayılan 'teacher'; geçersiz değer CHECK constraint'i tetikler.
    case
      when new.raw_user_meta_data->>'role' in ('teacher', 'admin', 'accounting')
        then new.raw_user_meta_data->>'role'
      else 'teacher'
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
