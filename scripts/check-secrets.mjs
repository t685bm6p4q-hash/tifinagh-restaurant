/** Garde sans sortie de valeurs : politique locale de Tifinagh + Gitleaks hors ligne. */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const PUBLIC_KEYS = new Set([
  'NEXT_PUBLIC_SITE_URL', 'NEXT_PUBLIC_GA_MEASUREMENT_ID', 'NEXT_PUBLIC_META_PIXEL_ID',
])
const PRIVATE_KEYS = ['MENU_ADMIN_PASSWORD', 'BLOB_READ_WRITE_TOKEN', 'BLOB_STORE_ID']
const SERVER_READERS = new Map([
  ['MENU_ADMIN_PASSWORD', new Set(['lib/admin-auth.ts'])],
  ['BLOB_READ_WRITE_TOKEN', new Set(['lib/menu-storage-env.ts', 'lib/menu-blob-access-probe.ts', 'scripts/verify-menu-production.mjs'])],
  ['BLOB_STORE_ID', new Set(['lib/menu-blob-access-probe.ts', 'scripts/verify-menu-production.mjs'])],
])
const SAFE_PLACEHOLDERS = new Set(['', 'CHANGE_ME', 'REPLACE_ME', '<password>', '<token>', '<store-id>'])
const SERVER_MODULE = /(?:^|\/)(?:admin-auth|menu-storage-env|menu-blob-access-probe|menu-blob-store|menu-kind|menu-upload-process|menu-dishes)(?:\.[cm]?[jt]sx?)?(?:['"\x60]|$)/
const SOURCE_PATH = /^(?!tests\/|scripts\/check-secrets\.mjs$).+\.(?:[cm]?[jt]sx?|sh|ya?ml)$/

/** Ne jamais ouvrir un vrai fichier env ou une clé privée, même si force-ajouté. */
export function forbiddenSecretPath(path) {
  const name = basename(path).toLowerCase()
  return (name === '.env' || name.startsWith('.env.') || name === '.envrc') && path !== '.env.example' ||
    /^(?:id_rsa|id_ed25519|id_ecdsa)$|\.(?:pem|key|p12|pfx)$/i.test(name)
}

function unquote(value) {
  if ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))) return value.slice(1, -1)
  return value
}

export function inspectSecretPolicy(path, source) {
  const failures = new Set()
  if (forbiddenSecretPath(path)) return ['fichier_secret_suivi']
  if (path === '.env.example') {
    for (const line of source.split(/\r?\n/)) {
      if (!line.trim() || line.trimStart().startsWith('#')) continue
      const match = /^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line)
      if (!match) { failures.add('template_env_invalide'); continue }
      const [, key, raw] = match
      if (key.startsWith('NEXT_PUBLIC_')) {
        if (!PUBLIC_KEYS.has(key)) failures.add('variable_publique_non_autorisee')
      } else if (!SAFE_PLACEHOLDERS.has(unquote(raw))) {
        failures.add('template_env_valeur_non_placeholder')
      }
    }
    return [...failures]
  }
  if (!SOURCE_PATH.test(path)) return []
  for (const name of source.matchAll(/\bNEXT_PUBLIC_[A-Z][A-Z0-9_]*\b/g)) {
    if (!PUBLIC_KEYS.has(name[0])) failures.add('variable_publique_non_autorisee')
  }
  if (/^next\.config\./.test(path) && /(?:^|[\n,{])\s*(?:["']env["']|env)\s*:/.test(source)) {
    failures.add('export_env_next_config_interdit')
  }
  for (const key of PRIVATE_KEYS) {
    // Références serveur autorisées explicitement ; le client ne doit jamais lire ces variables.
    const read = new RegExp(String.raw`process\s*\.\s*env\s*(?:\.\s*${key}\b|\[\s*['"\x60]${key}['"\x60]\s*\])`)
    if (read.test(source) && !SERVER_READERS.get(key).has(path)) failures.add('lecture_privee_hors_serveur')
    // Un littéral rattaché à une clé sensible n'est jamais un bon endroit pour un secret.
    const literal = new RegExp(String.raw`\b${key}\b\s*(?:['"\x60]\s*\])?\s*(?:=|:)\s*['"\x60][^'"\x60\r\n]+`)
    if (literal.test(source)) failures.add('valeur_privee_litterale')
    if (/\.(?:sh|ya?ml)$/.test(path) && new RegExp(String.raw`\b${key}\b\s*(?:=|:)\s*[A-Za-z0-9._-]+`).test(source)) {
      failures.add('valeur_privee_litterale')
    }
  }
  if (/^\s*['"]use client['"]\s*;?/m.test(source)) {
    for (const match of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"])([^'"]+)\1/g)) {
      if (SERVER_MODULE.test(match[2])) failures.add('import_serveur_depuis_client')
    }
  }
  return [...failures]
}

export function inspectClientBundle(source) {
  const failures = new Set()
  if (PRIVATE_KEYS.some(name => source.includes(name))) failures.add('nom_prive_dans_bundle_client')
  for (const name of source.matchAll(/\bNEXT_PUBLIC_[A-Z][A-Z0-9_]*\b/g)) {
    if (!PUBLIC_KEYS.has(name[0])) failures.add('variable_publique_non_autorisee')
  }
  return [...failures]
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 32 * 1024 * 1024 })
}
function filesInIndex(mode) {
  return (mode === '--staged'
    ? git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'])
    : git(['ls-files', '-z'])).split('\0').filter(Boolean)
}
function inspectIndex(mode) {
  const failures = new Map()
  for (const path of filesInIndex(mode)) {
    // Les fichiers interdits sont comptés sans lire leurs octets.
    const results = forbiddenSecretPath(path)
      ? ['fichier_secret_suivi']
      : path === '.env.example' || SOURCE_PATH.test(path)
        ? inspectSecretPolicy(path, git(['show', `:${path}`]))
        : []
    for (const rule of results) failures.set(rule, (failures.get(rule) ?? 0) + 1)
  }
  return failures
}
function filesRecursively(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const path = join(root, entry.name)
    return entry.isDirectory() ? filesRecursively(path) : entry.isFile() ? [path] : []
  })
}
function inspectBundle() {
  const dir = '.next/static'
  if (!existsSync(dir)) throw new Error('bundle_manquant')
  const failures = new Map()
  for (const path of filesRecursively(dir).filter(path => /\.(?:js|mjs|css|json|map)$/.test(path))) {
    for (const rule of inspectClientBundle(readFileSync(path, 'utf8'))) failures.set(rule, (failures.get(rule) ?? 0) + 1)
  }
  return failures
}

function runGitleaks(args) {
  // Gitleaks ne doit jamais imprimer secret, ligne, diff ou rapport, même avec --redact.
  const scannerEnv = { ...process.env, GITLEAKS_CONFIG_TOML: '[extend]\nuseDefault = true\n' }
  delete scannerEnv.GITLEAKS_CONFIG
  const result = spawnSync('gitleaks', [...args, '--redact=100', '--no-banner', '--log-level=error', '--exit-code=2',
    '--ignore-gitleaks-allow', '--gitleaks-ignore-path=/dev/null'], {
    env: scannerEnv, stdio: 'ignore',
  })
  if (result.error || result.status === null || (result.status !== 0 && result.status !== 2)) {
    throw new Error('gitleaks_indisponible_ou_erreur')
  }
  if (result.status === 2) throw new Error('gitleaks_correspondance_potentielle')
}

export function main(mode) {
  try {
    let findings = new Map()
    if (mode === '--staged' || mode === '--repo') findings = inspectIndex(mode)
    else if (mode === '--bundle') findings = inspectBundle()
    else if (mode !== '--history') throw new Error('mode_invalide')
    if (findings.size) {
      // Uniquement des catégories et nombres, jamais les noms de fichier ni leurs contenus.
      for (const [rule, count] of findings) console.error(`BLOQUÉ : ${rule} (${count})`)
      return 1
    }
    // Ne jamais lancer Gitleaks si la politique a détecté un fichier secret suivi/staged.
    if (mode === '--staged') runGitleaks(['git', '--staged', '.'])
    if (mode === '--history') runGitleaks(['git', '--log-opts=HEAD', '.'])
    if (mode === '--bundle') runGitleaks(['dir', '.next/static'])
    console.log(`OK garde secrets ${mode} (aucune valeur journalisée)`)
    return 0
  } catch (error) {
    const allowed = new Set(['bundle_manquant','gitleaks_indisponible_ou_erreur','gitleaks_correspondance_potentielle','mode_invalide'])
    console.error(`BLOQUÉ : ${error instanceof Error && allowed.has(error.message) ? error.message : 'erreur_controle'}`)
    return 1
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = main(process.argv[2])
