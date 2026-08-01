import { afterEach, describe, expect, it, vi } from 'vitest'

import { LISTENING_STATS_RENDERER_EVENT_NAME } from '@common/ipcNames'
import { applyListeningStatsReplacement, createListeningStatsService } from '@main/modules/listeningStats'

describe('listening stats persistence boundary', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('exposes explicit get and replace channels, then coalesces a replacement into the existing Store', () => {
    vi.useFakeTimers()
    const store = {
      get: vi.fn(() => undefined),
      set: vi.fn(),
    }
    const service = createListeningStatsService(store)
    const replacement: LX.ListeningStatsState = {
      totalSeconds: 42,
      days: { '2026-07-30': 42 },
      recents: [{ trackId: 'local:summer', progress: 42, duration: 180, updatedAt: 1 }],
    }

    expect(LISTENING_STATS_RENDERER_EVENT_NAME.get).toBe('listeningStats_get')
    expect(LISTENING_STATS_RENDERER_EVENT_NAME.replace).toBe('listeningStats_replace')
    expect(service.get()).toEqual({ totalSeconds: 0, days: {}, recents: [] })

    service.replace(replacement)
    expect(store.set).not.toHaveBeenCalled()

    vi.advanceTimersByTime(5000)
    expect(store.set).toHaveBeenCalledWith('listeningStats', replacement)
  })

  it('flushes a replacement immediately when the player changes track or closes', () => {
    const store = {
      get: vi.fn(() => undefined),
      set: vi.fn(),
    }
    const service = createListeningStatsService(store)
    const replacement: LX.ListeningStatsState = {
      totalSeconds: 9,
      days: { '2026-07-30': 9 },
      recents: [],
    }

    applyListeningStatsReplacement(service, { stats: replacement, flush: true })

    expect(store.set).toHaveBeenCalledWith('listeningStats', replacement)
  })
})
