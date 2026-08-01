<template>
  <section :class="$style.section" aria-labelledby="recent-tracks-title">
    <div :class="$style.heading">
      <h2 id="recent-tracks-title">最近播放</h2>
      <span v-if="tracks.length">{{ tracks.length }} 首</span>
    </div>
    <div v-if="tracks.length" :class="$style.list">
      <button v-for="track in tracks" :key="track.id" :class="$style.track" type="button" @click="$emit('play', track)">
        <span :class="$style.index">{{ track.title.slice(0, 1) }}</span>
        <span :class="$style.copy"><strong>{{ track.title }}</strong><span>{{ track.artist }}</span></span>
        <span :class="$style.play" aria-hidden="true"><svg-icon name="play-outline" /></span>
      </button>
    </div>
    <p v-else :class="$style.empty">还没有播放记录。</p>
  </section>
</template>

<script lang="ts" setup>
import type { HomeTrack } from './homeState'

defineProps<{ tracks: HomeTrack[] }>()
defineEmits<{ play: [track: HomeTrack] }>()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.section { padding-top: 30px; }
.heading { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 12px; h2 { font-size: 17px; } span { color: var(--color-font-label); font-size: 12px; } }
.list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.track { display: grid; min-width: 0; min-height: 56px; grid-template-columns: 30px minmax(0, 1fr) 24px; align-items: center; gap: 9px; padding: 8px 10px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; background: transparent; color: var(--color-font); cursor: pointer; text-align: left; transition: box-shadow @transition-fast, transform @transition-fast; &:hover { box-shadow: 0 8px 18px rgba(0, 0, 0, .1); transform: translateY(-2px); .play { opacity: 1; } } }
.index { display: flex; width: 30px; height: 30px; align-items: center; justify-content: center; border-radius: 6px; background: var(--color-primary-light-400-alpha-500); color: var(--color-primary); font-size: 12px; }
.copy { display: flex; min-width: 0; flex-flow: column nowrap; gap: 3px; strong, span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } strong { font-size: 13px; } span { color: var(--color-font-label); font-size: 11px; } }
.play { color: var(--color-primary); opacity: .55; transition: opacity @transition-fast; :global(.svg-icon) { width: 18px; height: 18px; } }
.empty { min-height: 34px; color: var(--color-font-label); font-size: 13px; }
@media (max-width: 920px) { .list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 650px) { .list { grid-template-columns: 1fr; } }
</style>
