import type {} from '@common/types/listening_stats'
import { createListeningStatsState, reduceListeningStats } from './reducer'

export interface ListeningProgressSnapshot {
  trackId: string
  duration: number
  progress: number
  at?: Date | number
}

export interface ListeningStatsRuntime {
  getState: () => LX.ListeningStatsState
  record: (snapshot: ListeningProgressSnapshot) => LX.ListeningStatsState
  replace: (nextState: LX.ListeningStatsState) => LX.ListeningStatsState
  resetProgress: (trackId: string, progress: number) => void
}

export const createListeningStatsRuntime = (initialState = createListeningStatsState()): ListeningStatsRuntime => {
  let state = initialState
  const lastProgress = new Map<string, number>()

  return {
    getState: () => state,
    record: (snapshot) => {
      const previousProgress = lastProgress.get(snapshot.trackId) ?? snapshot.progress
      lastProgress.set(snapshot.trackId, snapshot.progress)
      state = reduceListeningStats(state, {
        type: 'progress',
        trackId: snapshot.trackId,
        duration: snapshot.duration,
        previousProgress,
        progress: snapshot.progress,
        at: snapshot.at ?? new Date(),
      })
      return state
    },
    replace: (nextState) => {
      state = nextState
      lastProgress.clear()
      return state
    },
    resetProgress: (trackId, progress) => {
      if (!trackId) return
      lastProgress.set(trackId, progress)
    },
  }
}
