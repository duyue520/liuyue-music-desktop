import { describe, expect, it } from 'vitest'

import {
  createListeningStatsState,
  getLocalDayKey,
  isResumeEligible,
  reduceListeningStats,
} from '@renderer/services/listeningStats/reducer'
import { createListeningStatsRuntime } from '@renderer/services/listeningStats/runtime'

describe('listening stats reducer', () => {
  it('uses the local calendar day for daily totals', () => {
    const date = new Date(2026, 6, 29, 8, 5, 3)

    expect(getLocalDayKey(date)).toBe('2026-07-29')
  })

  it('counts only positive playback deltas up to two and a half seconds', () => {
    const state = createListeningStatsState()
    const counted = reduceListeningStats(state, {
      type: 'progress',
      trackId: 'local:morning',
      duration: 180,
      previousProgress: 12,
      progress: 14.4,
      at: new Date(2026, 6, 29, 8),
    })
    const skipped = reduceListeningStats(counted, {
      type: 'progress',
      trackId: 'local:morning',
      duration: 180,
      previousProgress: 14.4,
      progress: 30,
      at: new Date(2026, 6, 29, 8),
    })

    expect(counted).not.toBe(state)
    expect(state.totalSeconds).toBe(0)
    expect(counted.totalSeconds).toBeCloseTo(2.4)
    expect(counted.days).toEqual({ '2026-07-29': 2.4 })
    expect(skipped.totalSeconds).toBeCloseTo(2.4)
  })

  it('keeps a bounded, unique, most-recent-first history', () => {
    let state = createListeningStatsState()
    for (let index = 0; index < 101; index++) {
      state = reduceListeningStats(state, {
        type: 'progress',
        trackId: `local:${index}`,
        duration: 180,
        previousProgress: 0,
        progress: 1,
        at: new Date(2026, 6, 29, 8, 0, index),
      })
    }
    state = reduceListeningStats(state, {
      type: 'progress',
      trackId: 'local:4',
      duration: 180,
      previousProgress: 1,
      progress: 2,
      at: new Date(2026, 6, 29, 9),
    })

    expect(state.recents).toHaveLength(100)
    expect(state.recents[0]?.trackId).toBe('local:4')
    expect(state.recents.filter((recent) => recent.trackId == 'local:4')).toHaveLength(1)
    expect(state.recents.some((recent) => recent.trackId == 'local:0')).toBe(false)
  })

  it('offers resume only after ten seconds and with fifteen seconds remaining', () => {
    expect(isResumeEligible({ progress: 10, duration: 180 })).toBe(false)
    expect(isResumeEligible({ progress: 10.1, duration: 180 })).toBe(true)
    expect(isResumeEligible({ progress: 166, duration: 180 })).toBe(false)
    expect(isResumeEligible({ progress: 42, duration: 0 })).toBe(false)
  })
})

describe('listening stats runtime', () => {
  it('derives deltas from consecutive progress snapshots', () => {
    const runtime = createListeningStatsRuntime()

    runtime.record({ trackId: 'local:morning', duration: 180, progress: 10, at: new Date(2026, 6, 29, 8) })
    runtime.record({ trackId: 'local:morning', duration: 180, progress: 12, at: new Date(2026, 6, 29, 8) })

    expect(runtime.getState().totalSeconds).toBe(2)
  })
})
