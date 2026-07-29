export interface HomeTrack {
  id: string
  title: string
  artist: string
  artwork?: string | null
  listId?: string | null
}

export interface PublicAudioItem extends HomeTrack {
  source: string
}

export interface HomeInput {
  currentTrack: HomeTrack | null
  recentTracks: readonly HomeTrack[]
  localTrackCount: number
  playlistCount: number
  sourceCount: number
  online: boolean
  publicAudio: readonly PublicAudioItem[]
}

export interface HomeState {
  continueListening: HomeTrack | null
  recentTracks: HomeTrack[]
  myMusic: {
    localTrackCount: number
    playlistCount: number
  }
  sourceStatus: {
    sourceCount: number
    online: boolean
  }
  publicAudio: PublicAudioItem[]
  emptyState: {
    visible: boolean
    actions: Array<'scan-local'>
  }
}

/**
 * Converts renderer-owned input into an immutable view model. Data loading and
 * persistence deliberately stay outside this function so it remains testable.
 */
export const createHomeState = (input: HomeInput): HomeState => {
  const isEmpty = input.localTrackCount === 0 && input.sourceCount === 0 && input.publicAudio.length === 0

  return {
    continueListening: input.currentTrack,
    recentTracks: input.recentTracks.slice(0, 12),
    myMusic: {
      localTrackCount: input.localTrackCount,
      playlistCount: input.playlistCount,
    },
    sourceStatus: {
      sourceCount: input.sourceCount,
      online: input.online,
    },
    publicAudio: input.online ? input.publicAudio.slice() : [],
    emptyState: {
      visible: isEmpty,
      actions: isEmpty ? ['scan-local'] : [],
    },
  }
}
