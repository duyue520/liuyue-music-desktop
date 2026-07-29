<template>
  <main class="scroll" :class="$style.home">
    <header :class="$style.header">
      <div>
        <p :class="$style.eyebrow">LIUYUE MUSIC</p>
        <h1>首页</h1>
        <p v-if="todayListeningSeconds" :class="$style.listeningSummary">Today: {{ formatListeningTime(todayListeningSeconds) }}</p>
      </div>
      <router-link :class="$style.primaryAction" to="/local">
        <svg-icon name="nav-local" />
        <span>打开本地音乐</span>
      </router-link>
    </header>

    <continue-listening :track="homeState.continueListening" @play="resumeCurrentTrack" />
    <recent-tracks :tracks="homeState.recentTracks" @play="playRecentTrack" />
    <my-music :local-track-count="homeState.myMusic.localTrackCount" :playlist-count="homeState.myMusic.playlistCount" />
    <source-status :source-count="homeState.sourceStatus.sourceCount" :online="homeState.sourceStatus.online" />
    <public-audio :items="homeState.publicAudio" :online="homeState.sourceStatus.online" />
    <home-empty-state v-bind="homeState.emptyState" />
  </main>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from '@common/utils/vueTools'
import { playListById } from '@renderer/core/player'
import { userLists } from '@renderer/store/list/listManage/state'
import { playedList, playMusicInfo } from '@renderer/store/player/state'
import { userApi } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'
import { getListeningStats } from '@renderer/utils/ipc'
import { getLocalDayKey } from '@renderer/services/listeningStats/reducer'
import ContinueListening from './ContinueListening.vue'
import HomeEmptyState from './HomeEmptyState.vue'
import MyMusic from './MyMusic.vue'
import PublicAudio from './PublicAudio.vue'
import RecentTracks from './RecentTracks.vue'
import SourceStatus from './SourceStatus.vue'
import { createHomeState, type HomeTrack } from './homeState'

const online = ref(typeof navigator == 'undefined' || navigator.onLine)
const listeningStats = ref<LX.ListeningStatsState>({ totalSeconds: 0, days: {}, recents: [] })
const todayListeningSeconds = computed(() => listeningStats.value.days[getLocalDayKey(new Date())] ?? 0)
const formatListeningTime = (seconds: number) => `${Math.max(1, Math.round(seconds / 60))} min`

const getPlayableMusic = (music: LX.Music.MusicInfo | LX.Download.ListItem): LX.Music.MusicInfo => {
  return 'metadata' in music ? music.metadata.musicInfo : music
}

const toHomeTrack = (music: LX.Music.MusicInfo | LX.Download.ListItem, listId?: string | null): HomeTrack => {
  const playableMusic = getPlayableMusic(music)
  return {
    id: playableMusic.id,
    title: playableMusic.name,
    artist: playableMusic.singer,
    artwork: playableMusic.meta.picUrl ?? null,
    listId,
  }
}

const currentTrack = computed(() => playMusicInfo.musicInfo && !('progress' in playMusicInfo.musicInfo)
  ? toHomeTrack(playMusicInfo.musicInfo, playMusicInfo.listId)
  : null)

const homeState = computed(() => createHomeState({
  currentTrack: currentTrack.value,
  recentTracks: playedList.map(item => toHomeTrack(item.musicInfo, item.listId)),
  localTrackCount: appSetting['local.libraryPaths'].length,
  playlistCount: userLists.length,
  sourceCount: userApi.list.length,
  online: online.value,
  // Public catalog loading is intentionally deferred until its legal data service exists.
  publicAudio: [],
}))

const resumeCurrentTrack = () => {
  if (playMusicInfo.listId && playMusicInfo.musicInfo) playListById(playMusicInfo.listId, playMusicInfo.musicInfo.id)
  else window.app_event.play()
}

const playRecentTrack = (track: HomeTrack) => {
  if (track.listId) playListById(track.listId, track.id)
}

const handleOnline = () => { online.value = true }
const handleOffline = () => { online.value = false }

onMounted(() => {
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  void getListeningStats().then(stats => { listeningStats.value = stats }).catch(() => {})
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
})
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.home { box-sizing: border-box; height: 100%; overflow-y: auto; padding: 24px 28px 34px; }.header { display: flex; min-height: 66px; align-items: center; justify-content: space-between; gap: 18px; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); h1 { margin-top: 4px; font-size: 24px; line-height: 1.2; } }.eyebrow, .listeningSummary { color: var(--color-font-label); font-size: 10px; font-weight: 600; }.listeningSummary { margin-top: 4px; font-weight: 400; }.primaryAction { display: inline-flex; height: 36px; box-sizing: border-box; align-items: center; gap: 7px; padding: 0 13px; border-radius: 6px; background: var(--color-primary); color: var(--color-primary-dark-1000); font-size: 13px; transition: box-shadow @transition-fast, transform @transition-fast; :global(.svg-icon) { width: 17px; height: 17px; } &:hover { box-shadow: 0 8px 18px rgba(0, 0, 0, .15); transform: translateY(-2px); } }
@media (max-width: 760px) { .home { padding: 18px; }.header { align-items: flex-start; flex-flow: column nowrap; padding-bottom: 16px; }.primaryAction { width: 100%; justify-content: center; } }
</style>
