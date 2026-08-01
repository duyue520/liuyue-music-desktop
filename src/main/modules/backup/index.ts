import {
  copyFile,
  mkdir,
  readFile,
  rm,
} from 'node:fs/promises'
import { isAbsolute, relative, resolve } from 'node:path'
import { atomicWriteFile, atomicWriteJson } from './atomicFs'
import {
  createFileManifest,
  type SnapshotFileManifest,
  type SnapshotManifest,
} from './manifest'

interface DatabaseSnapshot {
  relativePath: string
  backup: (destination: string) => Promise<void>
  restore: (source: string) => Promise<void>
}

interface MigrationSnapshotOptions {
  dataPath: string
  fromVersion: string
  toVersion: string
  appVersion: string
  files: string[]
  database?: DatabaseSnapshot
  migrate: () => Promise<void>
  onRecovered?: (error: unknown) => void | Promise<void>
  now?: () => Date
}

export interface MigrationSnapshotResult {
  migrated: boolean
  recovered: boolean
  snapshotPath: string | null
}

const resolveInside = (rootPath: string, childPath: string) => {
  if (isAbsolute(childPath)) throw new Error(`Snapshot path must be relative: ${childPath}`)

  const absoluteRoot = resolve(rootPath)
  const absoluteChild = resolve(absoluteRoot, childPath)
  const relativePath = relative(absoluteRoot, absoluteChild)
  if (relativePath.startsWith('..') || isAbsolute(relativePath)) {
    throw new Error(`Snapshot path escapes the data directory: ${childPath}`)
  }
  return absoluteChild
}

const createSnapshotName = (date: Date) => date.toISOString().replace(/[:.]/g, '-')

const restoreFiles = async(
  dataPath: string,
  snapshotPath: string,
  entries: SnapshotFileManifest[],
  databasePath?: string,
) => {
  for (const entry of entries) {
    if (entry.path === databasePath) continue

    const targetPath = resolveInside(dataPath, entry.path)
    if (!entry.existed) {
      await rm(targetPath, { force: true })
      continue
    }

    const snapshotFilePath = resolveInside(snapshotPath, entry.path)
    await atomicWriteFile(targetPath, await readFile(snapshotFilePath))
  }
}

export const runMigrationWithSnapshot = async(
  options: MigrationSnapshotOptions,
): Promise<MigrationSnapshotResult> => {
  if (options.fromVersion === options.toVersion) {
    return {
      migrated: false,
      recovered: false,
      snapshotPath: null,
    }
  }

  const now = options.now?.() ?? new Date()
  const snapshotPath = resolve(
    options.dataPath,
    'snapshots',
    'auto',
    createSnapshotName(now),
  )
  await mkdir(snapshotPath, { recursive: true })

  const manifestEntries: SnapshotFileManifest[] = []
  for (const relativePath of [...new Set(options.files)]) {
    const sourcePath = resolveInside(options.dataPath, relativePath)
    const destinationPath = resolveInside(snapshotPath, relativePath)
    const entry = await createFileManifest(sourcePath, relativePath)
    manifestEntries.push(entry)
    if (!entry.existed) continue

    await mkdir(resolve(destinationPath, '..'), { recursive: true })
    await copyFile(sourcePath, destinationPath)
  }

  if (options.database) {
    const databaseDestination = resolveInside(snapshotPath, options.database.relativePath)
    await mkdir(resolve(databaseDestination, '..'), { recursive: true })
    await options.database.backup(databaseDestination)
    manifestEntries.push(await createFileManifest(
      databaseDestination,
      options.database.relativePath,
    ))
  }

  const manifest: SnapshotManifest = {
    schemaVersion: {
      from: options.fromVersion,
      to: options.toVersion,
    },
    appVersion: options.appVersion,
    createdAt: now.toISOString(),
    files: manifestEntries,
  }
  await atomicWriteJson(resolve(snapshotPath, 'manifest.json'), manifest)

  try {
    await options.migrate()
    return {
      migrated: true,
      recovered: false,
      snapshotPath,
    }
  } catch (error) {
    await restoreFiles(
      options.dataPath,
      snapshotPath,
      manifestEntries,
      options.database?.relativePath,
    )
    if (options.database) {
      await options.database.restore(resolveInside(snapshotPath, options.database.relativePath))
    }
    await options.onRecovered?.(error)
    return {
      migrated: false,
      recovered: true,
      snapshotPath,
    }
  }
}

