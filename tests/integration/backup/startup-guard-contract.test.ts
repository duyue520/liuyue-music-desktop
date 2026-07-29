import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const appModule = readFileSync(resolve(process.cwd(), 'src/main/app.ts'), 'utf8')

describe('startup migration guard integration', () => {
  it('inspects versions and snapshots data before initializing migrations', () => {
    const inspectIndex = appModule.indexOf('dbService.inspectDatabase(')
    const guardIndex = appModule.indexOf('runMigrationWithSnapshot({')
    const initIndex = appModule.indexOf('migrate: initializePersistentData')

    expect(inspectIndex).toBeGreaterThan(-1)
    expect(guardIndex).toBeGreaterThan(inspectIndex)
    expect(initIndex).toBeGreaterThan(guardIndex)
    expect(appModule).toContain("setSafeModeReason('migration-recovered')")
    expect(appModule).not.toMatch(/renameSync\(`?\$\{?dbPath/)
  })
})
