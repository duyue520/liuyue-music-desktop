import { randomUUID } from 'node:crypto'
import {
  mkdir,
  open,
  rename,
  rm,
} from 'node:fs/promises'
import {
  closeSync,
  fsyncSync,
  mkdirSync,
  openSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, resolve } from 'node:path'

type AtomicWriteData = string | Uint8Array

interface AtomicWriteOptions {
  replace?: (temporaryPath: string, targetPath: string) => Promise<void>
}

const syncDirectory = async(directoryPath: string) => {
  if (process.platform === 'win32') return

  const directory = await open(directoryPath, 'r')
  try {
    await directory.sync()
  } finally {
    await directory.close()
  }
}

export const atomicWriteFile = async(
  targetPath: string,
  data: AtomicWriteData,
  options: AtomicWriteOptions = {},
) => {
  const absoluteTargetPath = resolve(targetPath)
  const directoryPath = dirname(absoluteTargetPath)
  const temporaryPath = `${absoluteTargetPath}.tmp-${process.pid}-${randomUUID()}`
  const replace = options.replace ?? rename

  await mkdir(directoryPath, { recursive: true })

  const file = await open(temporaryPath, 'wx', 0o600)
  try {
    await file.writeFile(data)
    await file.sync()
  } finally {
    await file.close()
  }

  try {
    await replace(temporaryPath, absoluteTargetPath)
    await syncDirectory(directoryPath)
  } catch (error) {
    await rm(temporaryPath, { force: true })
    throw error
  }
}

export const atomicWriteJson = async(targetPath: string, value: unknown) => {
  await atomicWriteFile(targetPath, JSON.stringify(value, null, 2))
}

export const atomicWriteFileSync = (
  targetPath: string,
  data: AtomicWriteData,
) => {
  const absoluteTargetPath = resolve(targetPath)
  const directoryPath = dirname(absoluteTargetPath)
  const temporaryPath = `${absoluteTargetPath}.tmp-${process.pid}-${randomUUID()}`

  mkdirSync(directoryPath, { recursive: true })

  const descriptor = openSync(temporaryPath, 'wx', 0o600)
  try {
    writeFileSync(descriptor, data)
    fsyncSync(descriptor)
  } finally {
    closeSync(descriptor)
  }

  try {
    renameSync(temporaryPath, absoluteTargetPath)
  } catch (error) {
    rmSync(temporaryPath, { force: true })
    throw error
  }
}

export const atomicWriteJsonSync = (targetPath: string, value: unknown) => {
  atomicWriteFileSync(targetPath, JSON.stringify(value, null, 2))
}
