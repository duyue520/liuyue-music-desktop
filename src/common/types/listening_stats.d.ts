declare global {
  declare namespace LX {
    interface ListeningStatsRecent {
      trackId: string
      progress: number
      duration: number
      updatedAt: number
    }

    interface ListeningStatsState {
      totalSeconds: number
      days: Record<string, number>
      recents: ListeningStatsRecent[]
    }

    interface ListeningProgressAction {
      type: 'progress'
      trackId: string
      duration: number
      previousProgress: number
      progress: number
      at: Date | number
    }
  }
}

export {}
