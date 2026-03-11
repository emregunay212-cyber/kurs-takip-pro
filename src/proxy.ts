import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/login']

const ROLE_ROUTES: Record<string, string[]> = {
  teacher: ['/courses', '/attendance', '/reports', '/students'],
  admin: ['/admin', '/courses', '/attendance', '/reports', '/students', '/accounting'],
  accounting: ['/accounting', '/reports'],
}

// Routes that require role-based access check
const PROTECTED_PREFIXES = ['/admin', '/accounting', '/attendance', '/courses', '/students', '/reports']

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Giriş yapmamış → login'e yönlendir (public route değilse)
  if (!user && !PUBLIC_ROUTES.includes(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Giriş yapmış kullanıcı login sayfasına girmeye çalışıyorsa → dashboard'a yönlendir
  if (user && PUBLIC_ROUTES.includes(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // Rol bazlı route koruması
  if (user && PROTECTED_PREFIXES.some(p => pathname.startsWith(p))) {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = (profile?.role ?? 'teacher') as string
    const allowedPaths = ROLE_ROUTES[role] ?? []
    const isAllowed = allowedPaths.some(p => pathname.startsWith(p))

    if (!isAllowed) {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
