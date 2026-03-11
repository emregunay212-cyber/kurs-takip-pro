#!/usr/bin/env node
// check-context.js — Bağlam / mimari logic kontrolü
// Next.js App Router + Supabase'e özgü kurallar
// Kullanım: node check-context.js <dosya-yolu>

const fs = require('fs')
const path = require('path')

const filePath = process.argv[2]
if (!filePath) {
  console.error('Kullanım: node check-context.js <dosya-yolu>')
  process.exit(1)
}

if (!fs.existsSync(filePath)) {
  process.exit(0)
}

const content = fs.readFileSync(filePath, 'utf8')
const lines = content.split('\n')
const fileName = path.basename(filePath)
const relativePath = filePath.replace(/\\/g, '/')

const isClientFile = content.includes("'use client'") || content.includes('"use client"')
const isServerFile = !isClientFile

// Dosya konumundan component türünü tahmin et
const isPageFile = /\/app\/.*\/page\.tsx?$/.test(relativePath) || fileName === 'page.tsx' || fileName === 'page.ts'
const isLayoutFile = /\/app\/.*\/layout\.tsx?$/.test(relativePath) || fileName === 'layout.tsx'
const isRouteFile = /\/app\/.*\/route\.tsx?$/.test(relativePath) || fileName === 'route.ts'
const isComponentFile = /\/components\//.test(relativePath)

const issues = []

function addIssue(level, lineNum, message, code) {
  issues.push({ level, lineNum, message, code: code?.trim() })
}

// ── Kural 1: Server Component'ta client hook kullanımı ─
if (isServerFile) {
  const clientHooks = ['useState', 'useEffect', 'useRef', 'useCallback', 'useMemo', 'useContext', 'useReducer', 'useLayoutEffect']
  const hookPattern = new RegExp(`\\b(${clientHooks.join('|')})\\s*\\(`)
  lines.forEach((line, i) => {
    if (hookPattern.test(line) && !line.trim().startsWith('//')) {
      addIssue('HATA', i + 1, `"use client" direktifi olmayan dosyada React hook kullanımı: ${line.match(hookPattern)?.[1]}()`, line)
    }
  })
}

// ── Kural 2: Server Component'ta onClick/onChange handler ─
if (isServerFile) {
  lines.forEach((line, i) => {
    if (/\bon(Click|Change|Submit|Input|Focus|Blur|KeyDown|KeyUp|MouseOver)\s*=\s*\{/.test(line) && !line.trim().startsWith('//')) {
      addIssue('HATA', i + 1, '"use client" direktifi olmayan dosyada event handler kullanımı', line)
    }
  })
}

// ── Kural 3: Client dosyasında server-only import ─────
if (isClientFile) {
  lines.forEach((line, i) => {
    if (/from\s+['"]@\/lib\/supabase\/server['"]/.test(line)) {
      addIssue('HATA', i + 1, 'Client dosyasında server Supabase client import edildi (cookies() sadece server\'da çalışır)', line)
    }
    if (/from\s+['"]next\/headers['"]/.test(line)) {
      addIssue('HATA', i + 1, 'Client dosyasında next/headers import edildi (sadece server\'da çalışır)', line)
    }
    if (/from\s+['"]server-only['"]/.test(line)) {
      addIssue('HATA', i + 1, 'Client dosyasında server-only modül import edildi', line)
    }
  })
}

// ── Kural 4: Server Component'ta browser API kullanımı ─
if (isServerFile) {
  const browserAPIs = ['window\\.', 'document\\.', 'localStorage\\.', 'sessionStorage\\.', 'navigator\\.']
  const browserPattern = new RegExp(`\\b(${browserAPIs.join('|')})`)
  lines.forEach((line, i) => {
    if (browserPattern.test(line) && !line.trim().startsWith('//')) {
      addIssue('HATA', i + 1, 'Server Component\'ta tarayıcı API kullanımı', line)
    }
  })
}

// ── Kural 5: Supabase service_role key kullanımı ──────
lines.forEach((line, i) => {
  if (/service_role|SUPABASE_SERVICE_ROLE/.test(line) && !line.trim().startsWith('//')) {
    if (isClientFile) {
      addIssue('HATA', i + 1, 'Client dosyasında service_role key kullanımı (RLS bypass, güvenlik açığı)', line)
    } else {
      addIssue('UYARI', i + 1, 'service_role key kullanımı - RLS bypass yapıldığından emin olun', line)
    }
  }
})

// ── Kural 6: Client'ta createServerClient kullanımı ───
if (isClientFile) {
  lines.forEach((line, i) => {
    if (/createServerClient/.test(line) && !line.trim().startsWith('//')) {
      addIssue('HATA', i + 1, 'Client dosyasında createServerClient kullanımı (cookies() çalışmaz)', line)
    }
  })
}

// ── Kural 7: Server Component'ta useRouter yerine redirect ─
if (isServerFile && !isClientFile) {
  lines.forEach((line, i) => {
    if (/useRouter\s*\(\)/.test(line) && !line.trim().startsWith('//')) {
      addIssue('HATA', i + 1, 'Server Component\'ta useRouter kullanımı (redirect() kullanın)', line)
    }
  })
}

// ── Kural 8: async Server Component — await olmadan veri çekme ─
if (isServerFile && (isPageFile || isLayoutFile)) {
  lines.forEach((line, i) => {
    if (/supabase\.(from|auth)\(/.test(line) && !/await\s+/.test(line) && !/\.then\(/.test(line) && !line.trim().startsWith('//')) {
      addIssue('UYARI', i + 1, 'Supabase sorgusu await olmadan çağrılmış olabilir', line)
    }
  })
}

// ── Kural 9: API route'ta RLS bypass kontrolü ────────
if (isRouteFile) {
  const hasAuthCheck = /auth\.getUser|auth\.getSession|verifyAuth|requireAuth/.test(content)
  const hasSupabaseQuery = /\.from\(/.test(content)
  if (hasSupabaseQuery && !hasAuthCheck) {
    addIssue('UYARI', 0, 'API route\'ta kimlik doğrulama kontrolü eksik olabilir (auth.getUser kontrol edin)', '')
  }
}

// ── Kural 10: Paralel veri çekme fırsatı ─────────────
if (isServerFile && (isPageFile || isLayoutFile)) {
  let consecutiveAwaits = 0
  let prevLineHadAwait = false
  lines.forEach((line, i) => {
    const hasAwait = /^\s*(?:const|let|var)\s+\w+\s*=\s*await\s+supabase/.test(line)
    if (hasAwait && prevLineHadAwait) {
      consecutiveAwaits++
      if (consecutiveAwaits === 1) {
        addIssue('UYARI', i + 1, 'Ardışık await Supabase sorguları Promise.all() ile paralel çalıştırılabilir', line)
      }
    } else {
      consecutiveAwaits = 0
    }
    prevLineHadAwait = hasAwait
  })
}

// ── Kural 11: useEffect içinde async function doğrudan ─
if (isClientFile) {
  lines.forEach((line, i) => {
    if (/useEffect\s*\(\s*async/.test(line) && !line.trim().startsWith('//')) {
      addIssue('UYARI', i + 1, 'useEffect callback\'i direkt async olmamalı (içinde async fonksiyon tanımlayın)', line)
    }
  })
}

// ── Kural 12: key prop eksik map() ───────────────────
if (isClientFile || isServerFile) {
  lines.forEach((line, i) => {
    // Look for .map( with JSX return but check if subsequent lines have key=
    if (/\.map\s*\(\s*\(/.test(line) && !line.trim().startsWith('//')) {
      // Check the next 5 lines for key prop
      const context = lines.slice(i, Math.min(i + 5, lines.length)).join(' ')
      if (/<[A-Z][a-zA-Z]*|<[a-z]/.test(context) && !/\bkey\s*=/.test(context)) {
        addIssue('UYARI', i + 1, '.map() içinde JSX\'te key prop eksik olabilir', line)
      }
    }
  })
}

// ── Çıktı ──────────────────────────────────────────────
if (issues.length === 0) {
  process.exit(0)
}

issues.forEach(({ level, lineNum, message, code }) => {
  const icon = level === 'HATA' ? '❌' : '⚠️ '
  const lineStr = lineNum > 0 ? `Satır ${lineNum}: ` : ''
  console.log(`  ${icon} [${level}] ${lineStr}${message}`)
  if (code) {
    const trimmed = code.length > 80 ? code.substring(0, 77) + '...' : code
    console.log(`     └─ ${trimmed}`)
  }
})

const hasErrors = issues.some(i => i.level === 'HATA')
if (hasErrors) {
  process.exit(1)
}
