declare global {
  declare namespace LX {
    type LocalAudioExtension = 'mp3' | 'flac' | 'ogg' | 'oga' | 'wav' | 'm4a' | 'aac' | 'opus'

    interface LocalScanFailure {
      path: string
      reason: string
    }

    interface LocalScanEntry {
      path: string
      error?: unknown
    }

    interface LocalScanResult {
      paths: string[]
      duplicates: string[]
      failures: LocalScanFailure[]
      cancelled: boolean
    }

    interface LocalScanProgress {
      processed: number
      accepted: number
      total: number
    }

    interface LocalLibraryState {
      paths: string[]
      duplicates: string[]
      failures: LocalScanFailure[]
      isScanning: boolean
      dragPreviewCount: number
      progress: LocalScanProgress
      recentPaths: string[]
      lastScanAt: number
    }
  }
}

export {}
