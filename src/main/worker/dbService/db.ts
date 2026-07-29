import Database from 'better-sqlite3'
import { existsSync } from 'node:fs'
import { readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { atomicWriteFile } from '@main/modules/backup/atomicFs'
import tables, { DB_VERSION } from './tables'
import verifyDB from './verifyDB'
import migrateData from './migrate'

let db: Database.Database | null = null
let activeDatabasePath: string | null = null
let isExitListenerRegistered = false

const getDatabasePath = (lxDataPath: string) => path.join(lxDataPath, 'lx.data.db')
const getNativeBinding = () => path.join(
  __dirname,
  '../node_modules/better-sqlite3/build/Release/better_sqlite3.node',
)

const openExistingDatabase = (databasePath: string, readonly = false) => new Database(databasePath, {
  fileMustExist: true,
  nativeBinding: getNativeBinding(),
  readonly,
})

const readDatabaseVersion = (database: Database.Database) => {
  const row = database
    .prepare<[string]>('SELECT "field_value" FROM "main"."db_info" WHERE "field_name" = ?')
    .get('version') as { field_value: string } | undefined
  if (!row?.field_value) throw new Error('Database schema version is missing')
  return row.field_value
}

const initTables = (database: Database.Database) => {
  database.exec(`
    ${Array.from(tables.values()).join('\n')}
    INSERT INTO "main"."db_info" ("field_name", "field_value") VALUES ('version', '${DB_VERSION}');
  `)
}

export interface DatabaseMigrationInfo {
  exists: boolean
  currentVersion: string
  targetVersion: string
  needsMigration: boolean
}

export const inspectDatabase = (lxDataPath: string): DatabaseMigrationInfo => {
  const databasePath = getDatabasePath(lxDataPath)
  if (!existsSync(databasePath)) {
    return {
      exists: false,
      currentVersion: DB_VERSION,
      targetVersion: DB_VERSION,
      needsMigration: false,
    }
  }

  const inspectionDatabase = openExistingDatabase(databasePath, true)
  try {
    const currentVersion = readDatabaseVersion(inspectionDatabase)
    return {
      exists: true,
      currentVersion,
      targetVersion: DB_VERSION,
      needsMigration: currentVersion !== DB_VERSION,
    }
  } finally {
    inspectionDatabase.close()
  }
}

export const backupDatabase = async(lxDataPath: string, destination: string) => {
  const databasePath = getDatabasePath(lxDataPath)
  const sourceDatabase = db && activeDatabasePath === databasePath
    ? db
    : openExistingDatabase(databasePath)
  const shouldClose = sourceDatabase !== db

  try {
    sourceDatabase.pragma('wal_checkpoint(PASSIVE)')
    await sourceDatabase.backup(destination)
  } finally {
    if (shouldClose) sourceDatabase.close()
  }
}

export const closeDatabase = () => {
  if (!db) return
  if (db.open) db.close()
  db = null
  activeDatabasePath = null
}

export const restoreDatabase = async(lxDataPath: string, source: string) => {
  closeDatabase()
  const databasePath = getDatabasePath(lxDataPath)
  await atomicWriteFile(databasePath, await readFile(source))
  await Promise.all([
    rm(`${databasePath}-wal`, { force: true }),
    rm(`${databasePath}-shm`, { force: true }),
  ])
}

export const init = (lxDataPath: string, shouldMigrate = true): boolean | null => {
  const databasePath = getDatabasePath(lxDataPath)
  const dbFileExists = existsSync(databasePath)
  closeDatabase()

  if (dbFileExists) {
    db = openExistingDatabase(databasePath)
  } else {
    db = new Database(databasePath, {
      nativeBinding: getNativeBinding(),
    })
    initTables(db)
  }
  activeDatabasePath = databasePath
  db.pragma('journal_mode = WAL')

  if (dbFileExists && shouldMigrate) migrateData(db)
  if (dbFileExists) db.exec('PRAGMA optimize;')

  if (!verifyDB(db)) {
    closeDatabase()
    return null
  }

  if (!isExitListenerRegistered) {
    process.on('exit', closeDatabase)
    isExitListenerRegistered = true
  }
  console.log('db inited')
  return dbFileExists
}

export const getDB = (): Database.Database => {
  if (!db) throw new Error('Database is not initialized')
  return db
}
