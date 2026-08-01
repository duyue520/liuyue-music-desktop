import { createHash } from 'node:crypto'
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { atomicWriteFile } from '@main/modules/backup/atomicFs'
import { runMigrationWithSnapshot } from '@main/modules/backup'
import { clearSafeMode, getSafeModeReason, setSafeModeReason } from '@main/modules/safeMode/state'

const temporaryDirectories: string[] = []

const createDataDirectory = async() => {
  const directory = await mkdtemp(join(tmpdir(), 'liuyue-migration-'))
  temporaryDirectories.push(directory)
  return directory
}

afterEach(async() => {
  clearSafeMode()
  await Promise.all(temporaryDirectories.splice(0).map(async directory => {
    await rm(directory, { recursive: true, force: true })
  }))
})

describe('pre-migration data guard', () => {
  it('does not create a snapshot when the schema version is unchanged', async() => {
    const dataPath = await createDataDirectory()
    let migrateCalls = 0

    const result = await runMigrationWithSnapshot({
      dataPath,
      fromVersion: '2',
      toVersion: '2',
      appVersion: '1.0.0',
      files: ['config_v2.json'],
      migrate: async() => {
        migrateCalls++
      },
    })

    expect(result).toEqual({
      migrated: false,
      recovered: false,
      snapshotPath: null,
    })
    expect(migrateCalls).toBe(0)
    await expect(readdir(join(dataPath, 'snapshots', 'auto'))).rejects.toMatchObject({
      code: 'ENOENT',
    })
  })

  it('creates a complete manifest and database backup before migration starts', async() => {
    const dataPath = await createDataDirectory()
    const config = JSON.stringify({ version: '1', volume: 0.6 })
    const database = Buffer.from('consistent sqlite backup')
    await writeFile(join(dataPath, 'config_v2.json'), config)
    await writeFile(join(dataPath, 'lx.data.db'), database)

    let migrationObservedSnapshot = false
    const result = await runMigrationWithSnapshot({
      dataPath,
      fromVersion: '1',
      toVersion: '2',
      appVersion: '1.0.0',
      files: ['config_v2.json'],
      database: {
        relativePath: 'lx.data.db',
        backup: async destination => {
          await mkdir(dirname(destination), { recursive: true })
          await copyFile(join(dataPath, 'lx.data.db'), destination)
        },
        restore: async source => {
          await copyFile(source, join(dataPath, 'lx.data.db'))
        },
      },
      now: () => new Date('2026-07-29T10:11:12.000Z'),
      migrate: async() => {
        const snapshotRoot = join(dataPath, 'snapshots', 'auto', '2026-07-29T10-11-12-000Z')
        const manifest = JSON.parse(await readFile(join(snapshotRoot, 'manifest.json'), 'utf8'))
        const configEntry = manifest.files.find((entry: { path: string }) => entry.path === 'config_v2.json')
        const databaseEntry = manifest.files.find((entry: { path: string }) => entry.path === 'lx.data.db')

        expect(manifest).toMatchObject({
          schemaVersion: {
            from: '1',
            to: '2',
          },
          appVersion: '1.0.0',
          createdAt: '2026-07-29T10:11:12.000Z',
        })
        expect(configEntry.sha256).toBe(createHash('sha256').update(config).digest('hex'))
        expect(databaseEntry.sha256).toBe(createHash('sha256').update(database).digest('hex'))
        migrationObservedSnapshot = true
      },
    })

    expect(migrationObservedSnapshot).toBe(true)
    expect(result).toMatchObject({
      migrated: true,
      recovered: false,
    })
  })

  it('restores settings and the database, then enables safe mode when migration fails', async() => {
    const dataPath = await createDataDirectory()
    const configPath = join(dataPath, 'config_v2.json')
    const databasePath = join(dataPath, 'lx.data.db')
    await writeFile(configPath, '{"version":"1","theme":"original"}')
    await writeFile(databasePath, 'original database')

    const result = await runMigrationWithSnapshot({
      dataPath,
      fromVersion: '1',
      toVersion: '2',
      appVersion: '1.0.0',
      files: ['config_v2.json'],
      database: {
        relativePath: 'lx.data.db',
        backup: async destination => {
          await mkdir(dirname(destination), { recursive: true })
          await copyFile(databasePath, destination)
        },
        restore: async source => {
          await copyFile(source, databasePath)
        },
      },
      migrate: async() => {
        await writeFile(configPath, '{"version":"2","theme":"partial"}')
        await writeFile(databasePath, 'partial database')
        throw new Error('migration interrupted')
      },
      onRecovered: () => {
        setSafeModeReason('migration-recovered')
      },
    })

    expect(result).toMatchObject({
      migrated: false,
      recovered: true,
    })
    expect(await readFile(configPath, 'utf8')).toBe('{"version":"1","theme":"original"}')
    expect(await readFile(databasePath, 'utf8')).toBe('original database')
    expect(getSafeModeReason()).toBe('migration-recovered')
  })

  it('keeps the original file when atomic replacement fails', async() => {
    const dataPath = await createDataDirectory()
    const targetPath = join(dataPath, 'settings.json')
    await writeFile(targetPath, 'original')

    await expect(atomicWriteFile(targetPath, 'replacement', {
      replace: async() => {
        throw new Error('replace denied')
      },
    })).rejects.toThrow('replace denied')

    expect(await readFile(targetPath, 'utf8')).toBe('original')
    expect((await readdir(dataPath)).filter(name => name.includes('.tmp-'))).toEqual([])
  })
})
