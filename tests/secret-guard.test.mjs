import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { forbiddenSecretPath, inspectSecretPolicy, inspectClientBundle } from '../scripts/check-secrets.mjs'

describe('garde secrets Tifinagh (fixtures uniquement)', () => {
  it('refuse les fichiers env réels sans en lire le contenu', () => {
    for (const path of ['.env', '.env.local', 'lib/.env.production', '.ENV', '.envrc', 'private.key', 'cert.pem']) {
      assert.equal(forbiddenSecretPath(path), true)
      assert.deepEqual(inspectSecretPolicy(path, undefined), ['fichier_secret_suivi'])
    }
    assert.equal(forbiddenSecretPath('.env.example'), false)
  })
  it('autorise uniquement les noms publics connus et placeholders privés exacts dans le template', () => {
    assert.deepEqual(inspectSecretPolicy('.env.example', 'NEXT_PUBLIC_SITE_URL=https://example.invalid\nMENU_ADMIN_PASSWORD=\nBLOB_READ_WRITE_TOKEN=<token>\n# commentaire'), [])
    assert.deepEqual(inspectSecretPolicy('.env.example', 'MENU_ADMIN_PASSWORD=fixture-interdite'), ['template_env_valeur_non_placeholder'])
    assert.deepEqual(inspectSecretPolicy('.env.example', 'NEXT_PUBLIC_PASSWORD=\n'), ['variable_publique_non_autorisee'])
  })
  it('interdit un nouveau NEXT_PUBLIC même dans un fichier racine', () => {
    assert.deepEqual(inspectSecretPolicy('new-client.ts', 'const x = process.env.NEXT_PUBLIC_ADMIN_PASSWORD'), ['variable_publique_non_autorisee'])
    assert.deepEqual(inspectSecretPolicy('components/client.tsx', 'const url = process.env.NEXT_PUBLIC_SITE_URL'), [])
  })
  it('interdit export env Next config', () => {
    assert.deepEqual(inspectSecretPolicy('next.config.mjs', 'export default { env: { KEY: "fixture" } }'), ['export_env_next_config_interdit'])
  })
  it('interdit lecture privée hors modules serveur connus, même entre crochets', () => {
    assert.deepEqual(inspectSecretPolicy('components/client.tsx', 'const x=process.env["MENU_ADMIN_PASSWORD"]'), ['lecture_privee_hors_serveur'])
    assert.deepEqual(inspectSecretPolicy('lib/admin-auth.ts', 'return process.env.MENU_ADMIN_PASSWORD'), [])
    assert.deepEqual(inspectSecretPolicy('lib/menu-storage-env.ts', 'return Boolean(process.env.BLOB_READ_WRITE_TOKEN)'), [])
  })
  it('refuse littéraux privés en source et shell', () => {
    assert.ok(inspectSecretPolicy('lib/admin-auth.ts', 'process.env.MENU_ADMIN_PASSWORD = "fixture-fictive"').includes('valeur_privee_litterale'))
    assert.ok(inspectSecretPolicy('scripts/fixture.sh', 'MENU_ADMIN_PASSWORD=fixture-fictive').includes('valeur_privee_litterale'))
    assert.deepEqual(inspectSecretPolicy('.github/workflows/ci.yml', 'MENU_ADMIN_PASSWORD: ${{ secrets.MENU_ADMIN_PASSWORD }}'), [])
  })
  it('refuse import serveur depuis client, sans interdire le module public des menus', () => {
    assert.deepEqual(inspectSecretPolicy('components/c.tsx', "'use client'\nimport { getAdminPassword } from '@/lib/admin-auth'"), ['import_serveur_depuis_client'])
    assert.deepEqual(inspectSecretPolicy('components/c.tsx', "'use client'\nimport { menuPdfApiUrl } from '@/lib/menu-pdf'"), [])
  })
  it('refuse les noms privés et nouveaux NEXT_PUBLIC dans le bundle public', () => {
    assert.deepEqual(inspectClientBundle('var x="MENU_ADMIN_PASSWORD";'), ['nom_prive_dans_bundle_client'])
    assert.deepEqual(inspectClientBundle('var x="NEXT_PUBLIC_PRIVATE_TOKEN";'), ['variable_publique_non_autorisee'])
    assert.deepEqual(inspectClientBundle('var x="NEXT_PUBLIC_SITE_URL";'), [])
  })
})
