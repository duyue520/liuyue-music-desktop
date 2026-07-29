import {
  createAudio,
  getCurrentTime,
  getDuration,
  onTimeupdate,
  onVisibilityChange,
} from '@renderer/plugins/player'
import { getListeningStats, replaceListeningStats } from '@renderer/utils/ipc'
import { musicInfo, isPlay } from '@renderer/store/player/state'
import { createListeningStatsRuntime } from '@renderer/services/listeningStats/runtime'
import useMediaDevice from './useMediaDevice'
import usePlayerEvent from './usePlayerEvent'
import usePlayer from './usePlayer'
import usePlayStatus from './usePlayStatus'

const useListeningStats = () => {
  const runtime = createListeningStatsRuntime()
  let isHydrated = false
  let lastSentAt = 0

  const getTrackId = () => musicInfo.id ?? ''
  const resetProgress = () => runtime.resetProgress(getTrackId(), getCurrentTime())
  const persist = (force = false) => {
    if (!isHydrated) return
    const now = Date.now()
    if (!force && now - lastSentAt < 1000) return
    lastSentAt = now
    void replaceListeningStats(runtime.getState(), force).catch(() => {})
  }
  const recordProgress = () => {
    if (!isHydrated || document.hidden || !isPlay.value) {
      resetProgress()
      return
    }
    const trackId = getTrackId()
    if (!trackId) return
    runtime.record({ trackId, duration: getDuration(), progress: getCurrentTime() })
    persist()
  }
  const handlePause = () => {
    persist(true)
    resetProgress()
  }
  const handleTrackChange = () => {
    persist(true)
    resetProgress()
  }
  const handleVisibility = () => {
    if (document.hidden) {
      persist(true)
      resetProgress()
    }
  }

  void getListeningStats().then(stats => {
    runtime.replace(stats)
    isHydrated = true
    resetProgress()
  }).catch(() => {})

  const removeTimeupdate = onTimeupdate(recordProgress)
  const removeVisibilityListener = onVisibilityChange(handleVisibility)
  window.app_event.on('pause', handlePause)
  window.app_event.on('stop', handlePause)
  window.app_event.on('error', handlePause)
  window.app_event.on('musicToggled', handleTrackChange)

  return () => {
    persist(true)
    removeTimeupdate()
    removeVisibilityListener()
    window.app_event.off('pause', handlePause)
    window.app_event.off('stop', handlePause)
    window.app_event.off('error', handlePause)
    window.app_event.off('musicToggled', handleTrackChange)
  }
}

export default () => {
  createAudio()

  usePlayerEvent()
  useMediaDevice() // 初始化音频驱动输出设置
  usePlayer()
  const removeListeningStats = useListeningStats()
  const initPlayStatus = usePlayStatus()

  return () => {
    removeListeningStats()
    void initPlayStatus()
  }
}

