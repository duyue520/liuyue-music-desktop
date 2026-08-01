<template>
  <section :class="$style.section" aria-labelledby="continue-listening-title">
    <div :class="$style.heading">
      <h2 id="continue-listening-title">继续收听</h2>
    </div>
    <button v-if="track" :class="$style.track" type="button" @click="$emit('play')">
      <img v-if="track.artwork" :src="track.artwork" alt="" :class="$style.artwork">
      <span v-else :class="$style.placeholder"><svg-icon name="music" /></span>
      <span :class="$style.copy">
        <strong>{{ track.title }}</strong>
        <span>{{ track.artist }}</span>
      </span>
      <span :class="$style.play" aria-hidden="true"><svg-icon name="play-outline" /></span>
    </button>
    <p v-else :class="$style.empty">选择一首音乐后，它会留在这里。</p>
  </section>
</template>

<script lang="ts" setup>
import type { HomeTrack } from './homeState'

defineProps<{ track: HomeTrack | null }>()
defineEmits<{ play: [] }>()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.section { padding-top: 26px; }
.heading { margin-bottom: 12px; h2 { font-size: 17px; } }
.track { display: grid; width: 100%; min-height: 72px; grid-template-columns: 48px minmax(0, 1fr) 32px; align-items: center; gap: 12px; padding: 10px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; background: var(--color-primary-light-1000-alpha-700); color: var(--color-font); cursor: pointer; text-align: left; transition: box-shadow @transition-fast, transform @transition-fast; &:hover { box-shadow: 0 10px 24px rgba(0, 0, 0, .12); transform: translateY(-2px); .play { opacity: 1; } } }
.artwork, .placeholder { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; }
.placeholder { display: flex; align-items: center; justify-content: center; background: var(--color-primary-light-400-alpha-500); color: var(--color-primary); }
.copy { display: flex; min-width: 0; flex-flow: column nowrap; gap: 4px; strong, span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } strong { font-size: 14px; } span { color: var(--color-font-label); font-size: 12px; } }
.play { display: flex; align-items: center; justify-content: center; color: var(--color-primary); opacity: .58; transition: opacity @transition-fast; :global(.svg-icon) { width: 22px; height: 22px; } }
.empty { min-height: 48px; color: var(--color-font-label); font-size: 13px; }
</style>
