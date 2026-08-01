import { reactive } from '@common/utils/vueTools'

export const createLocalLibraryState = (initial: Partial<LX.LocalLibraryState> = {}) => reactive<LX.LocalLibraryState>({
  paths: initial.paths ?? [],
  duplicates: initial.duplicates ?? [],
  failures: initial.failures ?? [],
  isScanning: initial.isScanning ?? false,
  dragPreviewCount: initial.dragPreviewCount ?? 0,
  progress: initial.progress ?? { processed: 0, accepted: 0, total: 0 },
  recentPaths: initial.recentPaths ?? [],
  lastScanAt: initial.lastScanAt ?? 0,
})

export const updateRecentPaths = (recentPaths: string[], additions: string[]) => {
  const seen = new Set<string>()
  const next: string[] = []
  for (const path of [...additions, ...recentPaths]) {
    const key = path.trim().replace(/\\/g, '/').toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    next.push(path)
    if (next.length == 8) break
  }
  return next
}
