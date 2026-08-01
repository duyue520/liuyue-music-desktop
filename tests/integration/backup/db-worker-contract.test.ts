import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const databaseModule = readFileSync(
  resolve(root, 'src/main/worker/dbService/db.ts'),
  'utf8',
)
const workerEntry = readFileSync(
  resolve(root, 'src/main/worker/dbService/index.ts'),
  'utf8',
)

describe('database migration backup contract', () => {
  it('backs up WAL databases through the database worker API', () => {
    expect(databaseModule).toContain('export const inspectDatabase')
    expect(databaseModule).toContain('export const backupDatabase')
    expect(databaseModule).toContain("wal_checkpoint(PASSIVE)")
    expect(databaseModule).toMatch(/\.backup\(destination\)/)
    expect(databaseModule).toContain('export const restoreDatabase')
    expect(databaseModule).toContain('export const closeDatabase')
    expect(workerEntry).toMatch(/inspectDatabase[\s\S]+backupDatabase[\s\S]+restoreDatabase[\s\S]+closeDatabase/)
  })
})
