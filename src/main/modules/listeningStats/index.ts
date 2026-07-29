import type {} from '@common/types/listening_stats'
import { STORE_NAMES } from '@common/constants'
import { LISTENING_STATS_RENDERER_EVENT_NAME } from '@common/ipcNames'
import { mainHandle } from '@common/mainIpc'
import getStore from '@main/utils/store'

const STORE_KEY = 'listeningStats'
const PERSIST_DELAY = 5000

export interface ListeningStatsStore {
  get: <Value>(key: string) => Value | undefined
  set: (key: string, value: unknown) => void
}

export interface ListeningStatsReplacement {
  stats: LX.ListeningStatsState
  flush?: boolean
}

const createEmptyState = (): LX.ListeningStatsState => ({
  totalSeconds: 0,
  days: {},
  recents: [],
})

const cloneState = (state: LX.ListeningStatsState): LX.ListeningStatsState => ({
  totalSeconds: state.totalSeconds,
  days: { ...state.days },
  recents: state.recents.map(item => ({ ...item })),
})

const isStatsState = (value: unknown): value is LX.ListeningStatsState => {
  if (!value || typeof value != 'object') return false
  const stats = value as Partial<LX.ListeningStatsState>
  return typeof stats.totalSeconds == 'number' &&
    !!stats.days && typeof stats.days == 'object' &&
    Array.isArray(stats.recents)
}

export const createListeningStatsService = (store: ListeningStatsStore) => {
  const savedState = store.get<unknown>(STORE_KEY)
  let state = isStatsState(savedState) ? cloneState(savedState) : createEmptyState()
  let persistTimer: NodeJS.Timeout | null = null

  const flush = () => {
    if (persistTimer) {
      clearTimeout(persistTimer)
      persistTimer = null
    }
    store.set(STORE_KEY, cloneState(state))
  }

  const schedulePersist = () => {
    if (persistTimer) return
    persistTimer = setTimeout(flush, PERSIST_DELAY)
  }

  return {
    get: () => cloneState(state),
    replace: (nextState: LX.ListeningStatsState) => {
      state = isStatsState(nextState) ? cloneState(nextState) : createEmptyState()
      schedulePersist()
      return cloneState(state)
    },
    flush,
  }
}

export const applyListeningStatsReplacement = (
  service: ReturnType<typeof createListeningStatsService>,
  replacement: ListeningStatsReplacement,
) => {
  const state = service.replace(replacement.stats)
  if (replacement.flush) service.flush()
  return state
}

let hasRegistered = false

export default () => {
  if (hasRegistered) return
  hasRegistered = true

  const service = createListeningStatsService(getStore(STORE_NAMES.DATA))
  mainHandle<LX.ListeningStatsState>(LISTENING_STATS_RENDERER_EVENT_NAME.get, async() => service.get())
  mainHandle<ListeningStatsReplacement, LX.ListeningStatsState>(LISTENING_STATS_RENDERER_EVENT_NAME.replace, async({ params }) => applyListeningStatsReplacement(service, params))

  global.lx.event_app.on('main_window_close', service.flush)
}
