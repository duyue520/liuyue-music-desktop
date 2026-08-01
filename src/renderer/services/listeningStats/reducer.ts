import type {} from '@common/types/listening_stats'

const MAX_RECENTS = 100
const MAX_COUNTED_DELTA = 2.5

const isFiniteNumber = (value: number) => Number.isFinite(value)

const roundSeconds = (value: number) => Math.round(value * 1000) / 1000

const toDate = (value: Date | number) => value instanceof Date ? value : new Date(value)

export const getLocalDayKey = (value: Date | number) => {
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const createListeningStatsState = (): LX.ListeningStatsState => ({
  totalSeconds: 0,
  days: {},
  recents: [],
})

export const isResumeEligible = ({ progress, duration }: Pick<LX.ListeningStatsRecent, 'progress' | 'duration'>) => {
  return isFiniteNumber(progress) && isFiniteNumber(duration) && progress > 10 && duration - progress >= 15
}

const isValidProgressAction = (action: LX.ListeningProgressAction) => {
  const delta = action.progress - action.previousProgress
  return action.trackId.trim().length > 0 &&
    isFiniteNumber(action.duration) &&
    action.duration > 0 &&
    isFiniteNumber(action.progress) &&
    isFiniteNumber(action.previousProgress) &&
    delta > 0 &&
    delta <= MAX_COUNTED_DELTA
}

const updateRecents = (recents: LX.ListeningStatsRecent[], action: LX.ListeningProgressAction): LX.ListeningStatsRecent[] => {
  const recent: LX.ListeningStatsRecent = {
    trackId: action.trackId,
    progress: action.progress,
    duration: action.duration,
    updatedAt: toDate(action.at).getTime(),
  }
  return [recent, ...recents.filter((item) => item.trackId != action.trackId)].slice(0, MAX_RECENTS)
}

export const reduceListeningStats = (
  state: LX.ListeningStatsState,
  action: LX.ListeningProgressAction,
): LX.ListeningStatsState => {
  if (!isValidProgressAction(action)) return state

  const delta = roundSeconds(action.progress - action.previousProgress)
  const dayKey = getLocalDayKey(action.at)
  if (!dayKey) return state

  return {
    totalSeconds: roundSeconds(state.totalSeconds + delta),
    days: {
      ...state.days,
      [dayKey]: roundSeconds((state.days[dayKey] ?? 0) + delta),
    },
    recents: updateRecents(state.recents, action),
  }
}
