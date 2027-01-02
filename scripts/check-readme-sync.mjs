#!/usr/bin/env node
// Eleven-language README sync gate: verifies all 11 standard README files
// share the same number of `## ` sections as README.md, the canonical
// 11-language switcher, the published install command, and any config keys.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const INSTALL_COMMAND = 'dsh plugin --profile web add dsh-progress-payment'
const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'
const CONFIG_HEADING_RE =
  /^##\s+(?:Configuration|配置|設定|설정|कॉन्फ़िगरेशन|Configuración|Configuração|Konfiguration|Конфигурация)\s*$/u
const SEPARATOR_ROW_RE = /^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u
const HEADER_CELLS = new Set([
  'key', 'flag', 'option', 'name', 'setting', 'field', 'parameter', 'param', 'env', 'variable', 'property',
  '键', '鍵', '配置键', '配置鍵', '配置项', '配置項', '参数', '參數', '选项', '選項', '字段', '欄位',
  'clave', 'chave', 'कुंजी', 'キー', '키', 'clé', 'schlüssel', 'ключ',
])

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const configKeysOf = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex((line) => CONFIG_HEADING_RE.test(line.trim()))
  if (start === -1) return []
  const end = lines.findIndex((line, idx) => idx > start && /^##\s+/u.test(line))
  const section = lines.slice(start + 1, end === -1 ? undefined : end)
  const keys = []
  for (let i = 0; i < section.length; i++) {
    const line = section[i].trim()
    if (!line.startsWith('|')) continue
    if (SEPARATOR_ROW_RE.test(line)) continue
    const nextLine = (section[i + 1] ?? '').trim()
    if (SEPARATOR_ROW_RE.test(nextLine)) continue
    const cells = line.split('|').map((cell) => cell.trim())
    const rawKey = cells[1]
    if (!rawKey || /^[\s:-]+$/u.test(rawKey)) continue
    const normalized = rawKey.replace(/[*_`]/gu, '').trim().toLowerCase()
    if (HEADER_CELLS.has(normalized)) continue
    const tokens = [...rawKey.matchAll(/`([^`]+)`/gu)].map((m) => m[1].trim()).filter(Boolean)
    if (tokens.length > 0) keys.push(...tokens)
    else keys.push(rawKey.replace(/[*_]/gu, '').trim())
  }
  return [...new Set(keys)]
}

const failures = []
const contents = FILES.map((file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  return readFileSync(filePath, 'utf8')
})

const source = contents[0]
if (!source) {
  console.error('readme-sync failed: README.md is missing')
  process.exit(1)
}
const expectedSections = sectionCount(source)
const expectedKeys = configKeysOf(source)

for (let i = 0; i < FILES.length; i++) {
  const file = FILES[i]
  const text = contents[i]
  if (!text) continue
  if (sectionCount(text) !== expectedSections) {
    failures.push(`${file}: ${sectionCount(text)} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes(CANONICAL_SWITCHER)) {
    failures.push(`${file}: missing canonical 11-language switcher`)
  }
  if (!text.includes(INSTALL_COMMAND)) {
    failures.push(`${file}: missing install command "${INSTALL_COMMAND}"`)
  }
  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) {
      failures.push(`${file}: missing config key \`${key}\``)
    }
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
console.log(
  `readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, the canonical 11-language switcher, 1 install command, and ${expectedKeys.length} config key(s)`,
)
