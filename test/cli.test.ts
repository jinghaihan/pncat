import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { getFixturePath } from './_shared'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const FIXTURE = getFixturePath('pnpm', 'detect-exit-code')

describe('runCliAction', () => {
  it.each(['detect', 'check'])('exits with code 1 when %s finds catalog assignments to migrate', (mode) => {
    const files = ['package.json', 'pnpm-workspace.yaml']
    const before = files.map(file => readFileSync(`${FIXTURE}/${file}`, 'utf-8'))
    const result = spawnSync(process.execPath, [
      '--import',
      'tsx',
      'src/cli.ts',
      mode,
      '--cwd',
      FIXTURE,
      '-f',
    ], { cwd: ROOT, encoding: 'utf-8', timeout: 15_000 })

    expect(result.error).toBeUndefined()
    expect(result.status).toBe(1)
    expect(result.stdout).toContain('is-number')
    expect(result.stdout).toContain('pncat migrate')
    expect(result.stdout).toContain('detect complete')
    expect(result.stderr).toBe('')
    expect(files.map(file => readFileSync(`${FIXTURE}/${file}`, 'utf-8'))).toEqual(before)
  })

  it.each(['detect', 'check'])('exits with code 0 when %s has no dependencies to migrate', (mode) => {
    const result = spawnSync(process.execPath, [
      '--import',
      'tsx',
      'src/cli.ts',
      mode,
      '--cwd',
      FIXTURE,
    ], { cwd: ROOT, encoding: 'utf-8', timeout: 15_000 })

    expect(result.error).toBeUndefined()
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('no dependencies to migrate')
    expect(result.stderr).toBe('')
  })
})
