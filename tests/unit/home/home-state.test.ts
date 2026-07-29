import { describe, expect, it } from 'vitest'

import { createHomeState, type HomeInput } from '@renderer/views/Home/homeState'

const createInput = (overrides: Partial<HomeInput> = {}): HomeInput => ({
  currentTrack: null,
  recentTracks: [],
  localTrackCount: 0,
  playlistCount: 0,
  sourceCount: 0,
  online: false,
  publicAudio: [],
  ...overrides,
})

describe('createHomeState', () => {
  it('shows the local scan action whenever no library, source, or public audio is available', () => {
    const state = createHomeState(createInput({ online: true }))

    expect(state.emptyState).toEqual({
      visible: true,
      actions: ['scan-local'],
    })
    expect(state.publicAudio).toEqual([])
  })

  it('hides the empty state when public audio is available', () => {
    const state = createHomeState(createInput({
      online: true,
      publicAudio: [{ id: 'public-1', title: 'Open recording', artist: 'Public archive', source: 'Archive' }],
    }))

    expect(state.emptyState.visible).toBe(false)
  })

  it('keeps recent tracks in input order and limits them to twelve without mutating inputs', () => {
    const recentTracks = Array.from({ length: 14 }, (_, index) => ({
      id: `track-${index + 1}`,
      title: `Track ${index + 1}`,
      artist: 'Liuyue',
    }))
    const input = createInput({ recentTracks })

    const state = createHomeState(input)

    expect(state.recentTracks).toHaveLength(12)
    expect(state.recentTracks.map(track => track.id)).toEqual(recentTracks.slice(0, 12).map(track => track.id))
    expect(input.recentTracks).toHaveLength(14)
    expect(input.recentTracks).toBe(recentTracks)
    expect(state.recentTracks).not.toBe(recentTracks)
  })

  it('exposes public audio only while online without mutating the public audio input', () => {
    const publicAudio = [{
      id: 'archive-1',
      title: 'Open recording',
      artist: 'Public archive',
      source: 'Internet Archive',
    }]

    expect(createHomeState(createInput({ online: false, publicAudio })).publicAudio).toEqual([])

    const state = createHomeState(createInput({ online: true, publicAudio }))
    expect(state.publicAudio).toEqual(publicAudio)
    expect(state.publicAudio).not.toBe(publicAudio)
    expect(publicAudio).toHaveLength(1)
  })
})
