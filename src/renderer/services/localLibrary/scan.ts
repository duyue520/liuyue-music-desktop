import type {} from '@common/types/local_library'

export const supportedAudioExtensions = new Set<LX.LocalAudioExtension>([
  'mp3',
  'flac',
  'ogg',
  'oga',
  'wav',
  'm4a',
  'aac',
  'opus',
])

export interface CollectAudioPathsOptions {
  signal?: AbortSignal
  batchSize?: number
  onBatch?: (progress: LX.LocalScanProgress) => void
}

export interface PathDedupeResult {
  paths: string[]
  duplicates: string[]
}

const getReason = (error: unknown) => {
  if (error instanceof Error) return error.message
  if (typeof error == 'string' && error) return error
  return '无法读取此位置'
}

const getPath = (entry: string | LX.LocalScanEntry) => typeof entry == 'string' ? entry : entry.path

const isFailedEntry = (entry: string | LX.LocalScanEntry): entry is LX.LocalScanEntry => {
  return typeof entry != 'string' && entry.error != null
}

const getExtension = (path: string) => {
  const fileName = path.replace(/\\/g, '/').split('/').pop() ?? ''
  const dotIndex = fileName.lastIndexOf('.')
  return dotIndex < 1 ? '' : fileName.slice(dotIndex + 1).toLowerCase()
}

export const canonicalizePath = (path: string) => {
  const normalized = path.trim().replace(/\\/g, '/')
  const parts: string[] = []
  for (const part of normalized.split('/')) {
    if (!part || part == '.') continue
    if (part == '..') {
      if (parts.length > 1 || (parts.length == 1 && !parts[0].endsWith(':'))) parts.pop()
      continue
    }
    parts.push(part)
  }
  return parts.join('/').toLowerCase()
}

export const dedupeByCanonicalPath = (paths: string[]): PathDedupeResult => {
  const seen = new Set<string>()
  const uniquePaths: string[] = []
  const duplicates: string[] = []

  for (const path of paths) {
    const canonicalPath = canonicalizePath(path)
    if (!canonicalPath || seen.has(canonicalPath)) {
      if (path) duplicates.push(path)
      continue
    }
    seen.add(canonicalPath)
    uniquePaths.push(path)
  }

  return { paths: uniquePaths, duplicates }
}

export const collectAudioPaths = (
  entries: Array<string | LX.LocalScanEntry>,
  supportedExtensions: ReadonlySet<string>,
  options: CollectAudioPathsOptions = {},
): LX.LocalScanResult => {
  const paths: string[] = []
  const failures: LX.LocalScanFailure[] = []
  const batchSize = Math.max(1, options.batchSize ?? 100)
  let processed = 0
  let cancelled = false

  for (const entry of entries) {
    if (options.signal?.aborted) {
      cancelled = true
      break
    }

    const path = getPath(entry)
    if (isFailedEntry(entry)) {
      failures.push({ path, reason: getReason(entry.error) })
    } else if (supportedExtensions.has(getExtension(path))) {
      paths.push(path)
    }

    processed += 1
    if (processed % batchSize == 0) {
      options.onBatch?.({ processed, accepted: paths.length, total: entries.length })
    }
  }

  const deduped = dedupeByCanonicalPath(paths)
  return {
    paths: deduped.paths,
    duplicates: deduped.duplicates,
    failures,
    cancelled,
  }
}

const yieldToEventLoop = async() => {
  await new Promise<void>(resolve => {
    setTimeout(() => { resolve() }, 0)
  })
}

export const collectAudioPathsAsync = async(
  entries: Array<string | LX.LocalScanEntry>,
  supportedExtensions: ReadonlySet<string>,
  options: CollectAudioPathsOptions = {},
): Promise<LX.LocalScanResult> => {
  const paths: string[] = []
  const failures: LX.LocalScanFailure[] = []
  const batchSize = Math.max(1, options.batchSize ?? 100)
  let processed = 0
  let cancelled = false

  for (const entry of entries) {
    if (options.signal?.aborted) {
      cancelled = true
      break
    }

    const path = getPath(entry)
    if (isFailedEntry(entry)) {
      failures.push({ path, reason: getReason(entry.error) })
    } else if (supportedExtensions.has(getExtension(path))) {
      paths.push(path)
    }

    processed += 1
    if (processed % batchSize == 0) {
      options.onBatch?.({ processed, accepted: paths.length, total: entries.length })
      await yieldToEventLoop()
    }
  }

  const deduped = dedupeByCanonicalPath(paths)
  return {
    paths: deduped.paths,
    duplicates: deduped.duplicates,
    failures,
    cancelled,
  }
}

const mergeDuplicateMarkers = (duplicates: string[]) => dedupeByCanonicalPath(duplicates).paths

export const mergeScanResult = (
  existing: LX.LocalScanResult,
  scanned: LX.LocalScanResult,
): LX.LocalScanResult => {
  const combined = dedupeByCanonicalPath([...existing.paths, ...scanned.paths])
  return {
    paths: combined.paths,
    duplicates: mergeDuplicateMarkers([...existing.duplicates, ...scanned.duplicates, ...combined.duplicates]),
    failures: [...existing.failures, ...scanned.failures],
    cancelled: scanned.cancelled,
  }
}
