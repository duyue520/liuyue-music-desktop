import { createHash } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'

export interface SnapshotFileManifest {
  path: string
  existed: boolean
  size: number
  sha256: string | null
}

export interface SnapshotManifest {
  schemaVersion: {
    from: string
    to: string
  }
  appVersion: string
  createdAt: string
  files: SnapshotFileManifest[]
}

export const createFileManifest = async(
  filePath: string,
  relativePath: string,
): Promise<SnapshotFileManifest> => {
  try {
    const [metadata, contents] = await Promise.all([
      stat(filePath),
      readFile(filePath),
    ])

    return {
      path: relativePath,
      existed: true,
      size: metadata.size,
      sha256: createHash('sha256').update(contents).digest('hex'),
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    return {
      path: relativePath,
      existed: false,
      size: 0,
      sha256: null,
    }
  }
}

