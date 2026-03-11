#!/usr/bin/env node
// check-security.js — Güvenlik açığı tarayıcı
// Kullanım: node check-security.js <dosya-yolu>

const fs = require('fs')
const path = require('path')

const filePath = process.argv[2]
if (!filePath) {
  console.error('Kullanım: node check-security.js <dosya-yolu>')
  process.exit(1)
}

if (!fs.existsSync(filePath)) {
  process.exit(0)
}

const content = fs.readFileSync(filePath, 'utf8')
const lines = content.split('\n')
const fileName = path.basename(filePath)
const isClientFile = content.includes("'use client'") || content.includes('"use client"')
const isServerFile = !isClientFile

const issues = []

function addIssue(level, lineNum, message, code) {
  issues.push({ level, lineNum, message, code: code?.trim() })
}

// ── Kural 1: eval() kullanımı ─────────────────────────
lines.forEach((line, i) => {
  if (/\beval\s*\(/.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'eval() kullanımı tehlikeli (RCE riski)', line)
  }
})

// ── Kural 2: dangerouslySetInnerHTML ──────────────────
lines.forEach((line, i) => {
  if (/dangerouslySetInnerHTML/.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'dangerouslySetInnerHTML XSS açığı oluşturabilir', line)
  }
})

// ── Kural 3: innerHTML atama ──────────────────────────
lines.forEach((line, i) => {
  if (/\.innerHTML\s*=/.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'innerHTML ataması XSS açığı oluşturabilir', line)
  }
})

// ── Kural 4: process.env client-side ─────────────────
if (isClientFile) {
  lines.forEach((line, i) => {
    // NEXT_PUBLIC_ prefixed vars are OK on client
    if (/process\.env\.[A-Z_]+/.test(line) && !/process\.env\.NEXT_PUBLIC_/.test(line) && !line.trim().startsWith('//')) {
      addIssue('HATA', i + 1, 'Client dosyasında gizli env değişkeni kullanımı (secret sızması riski)', line)
    }
  })
}

// ── Kural 5: Hardcoded token/password/secret ──────────
const secretPatterns = [
  { re: /(['"`])(?:sk-|ghp_|glpat-|xox[baprs]-)[a-zA-Z0-9_-]{10,}\1/, label: 'Hardcoded API token' },
  { re: /password\s*[:=]\s*(['"`])[^\1]{4,}\1/i, label: 'Hardcoded şifre' },
  { re: /secret\s*[:=]\s*(['"`])[^\1]{8,}\1/i, label: 'Hardcoded secret' },
  { re: /apiKey\s*[:=]\s*(['"`])[a-zA-Z0-9_-]{16,}\1/, label: 'Hardcoded API key' },
]
lines.forEach((line, i) => {
  if (line.trim().startsWith('//')) return
  secretPatterns.forEach(({ re, label }) => {
    if (re.test(line)) {
      addIssue('HATA', i + 1, `${label} tespit edildi`, line)
    }
  })
})

// ── Kural 6: console.log (temizlenmemiş debug) ────────
lines.forEach((line, i) => {
  if (/\bconsole\.(log|warn|error|debug|info)\b/.test(line) && !line.trim().startsWith('//')) {
    addIssue('UYARI', i + 1, 'console.log() production kodda bırakılmamalı', line)
  }
})

// ── Kural 7: TODO/FIXME yorumları ────────────────────
lines.forEach((line, i) => {
  if (/\/\/\s*(TODO|FIXME|HACK|XXX)\b/i.test(line)) {
    addIssue('UYARI', i + 1, 'Tamamlanmamış TODO/FIXME yorum', line)
  }
})

// ── Kural 8: SQL string birleştirme ──────────────────
lines.forEach((line, i) => {
  if (/`[^`]*\$\{[^}]+\}[^`]*`/.test(line) && /SELECT|INSERT|UPDATE|DELETE|WHERE/i.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'SQL sorgusu string interpolasyon ile oluşturuluyor (SQL injection riski)', line)
  }
})

// ── Kural 9: Command injection ───────────────────────
lines.forEach((line, i) => {
  if (/\.exec\s*\(\s*req\./.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'exec() ile request verisi kullanımı (command injection riski)', line)
  }
})

// ── Kural 10: Mass assignment ─────────────────────────
lines.forEach((line, i) => {
  if (/\{\s*\.\.\.(req\.body|request\.body|body)\s*\}/.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'req.body spread kullanımı (mass assignment riski)', line)
  }
})

// ── Kural 11: Auth bypass (eksik await) ───────────────
lines.forEach((line, i) => {
  if (/(?<!await\s)supabase\.auth\.getUser\s*\(\)/.test(line) && !line.trim().startsWith('//')) {
    addIssue('HATA', i + 1, 'supabase.auth.getUser() await olmadan çağrıldı (auth bypass riski)', line)
  }
})

// ── Kural 12: fetch() güvensiz URL ───────────────────
lines.forEach((line, i) => {
  if (/fetch\s*\(\s*['"`]http:\/\//.test(line) && !line.trim().startsWith('//')) {
    addIssue('UYARI', i + 1, 'HTTP (şifresiz) fetch kullanımı, HTTPS kullanın', line)
  }
})

// ── Çıktı ──────────────────────────────────────────────
if (issues.length === 0) {
  process.exit(0)
}

const errors = issues.filter(i => i.level === 'HATA')
const warnings = issues.filter(i => i.level === 'UYARI')

issues.forEach(({ level, lineNum, message, code }) => {
  const icon = level === 'HATA' ? '❌' : '⚠️ '
  console.log(`  ${icon} [${level}] Satır ${lineNum}: ${message}`)
  if (code) {
    const trimmed = code.length > 80 ? code.substring(0, 77) + '...' : code
    console.log(`     └─ ${trimmed}`)
  }
})

if (errors.length > 0) {
  process.exit(1)
}
