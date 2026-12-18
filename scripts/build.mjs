import { existsSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))

function fail(message) {
  console.error(`build: ${message}`)
  process.exit(1)
}

const required = [
  pkg.main,
  pkg.exports?.['.'],
  pkg.exports?.['./client'],
  pkg.exports?.['./icon'],
  pkg.dsh?.bundle?.patch,
]
for (const entry of required) {
  if (typeof entry !== 'string' || !existsSync(resolve(root, entry))) {
    fail(`missing runtime resource ${String(entry)}`)
  }
}

for (const file of ['index.js', 'client.js']) {
  const result = spawnSync(process.execPath, ['--check', resolve(root, file)], { stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

for (const locale of ['en', 'zh']) {
  const file = resolve(root, 'locale', `${locale}.json`)
  if (!existsSync(file)) fail(`missing locale/${locale}.json`)
  const data = JSON.parse(readFileSync(file, 'utf8'))
  if (typeof data?.meta?.title !== 'string' || data.meta.title.trim() === '') {
    fail(`locale/${locale}.json is missing meta.title`)
  }
  if (typeof data?.meta?.description !== 'string' || data.meta.description.trim() === '') {
    fail(`locale/${locale}.json is missing meta.description`)
  }
}

const patch = readFileSync(resolve(root, pkg.dsh.bundle.patch), 'utf8')
if (/(^|\s)(?:&|\*|!!|<<)/.test(patch) || /(^|\s)(?:include|extends):/.test(patch)) {
  fail('cordis.patch.yml must not use groups, aliases, custom tags or includes')
}
const topLevel = patch.split(/\r?\n/).filter(line => /^-\s/.test(line))
if (topLevel.length !== 1 || !/^-\s+insert:\s*$/.test(topLevel[0])) {
  fail('cordis.patch.yml must contain only one insert operation')
}
const ids = [...patch.matchAll(/^\s+-\s+id:\s+["']?([^"'\s]+)["']?\s*$/gm)].map(match => match[1])
if (ids.length === 0) fail('cordis.patch.yml has no inserted ids')
for (const id of ids) {
  if (!id.startsWith(`${pkg.name}:`)) fail(`inserted id "${id}" is not prefixed with ${pkg.name}:`)
}
const names = [...patch.matchAll(/^\s+name:\s+["']?([^"'\s]+)["']?\s*$/gm)].map(match => match[1])
if (names.length !== ids.length) fail('each inserted row must name one module')
for (const name of names) {
  if (name !== pkg.name) fail(`inserted module ${name} must be this package`)
}

console.log(`built ${pkg.name}@${pkg.version}: ${required.length} exports and ${ids.length} patch row(s) verified`)
