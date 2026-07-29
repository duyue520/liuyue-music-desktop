<template>
  <section :class="$style.section" aria-labelledby="my-music-title">
    <div :class="$style.heading"><h2 id="my-music-title">我的音乐</h2></div>
    <div :class="$style.actions">
      <router-link to="/local"><svg-icon name="nav-local" /><span><strong>本地音乐</strong><small>{{ localTrackCount }} 首</small></span></router-link>
      <router-link to="/list"><svg-icon name="nav-playlist" /><span><strong>我的歌单</strong><small>{{ playlistCount }} 个</small></span></router-link>
    </div>
  </section>
</template>

<script lang="ts" setup>
defineProps<{ localTrackCount: number, playlistCount: number }>()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.section { padding-top: 30px; }
.heading { margin-bottom: 12px; h2 { font-size: 17px; } }
.actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; a { display: flex; min-height: 62px; align-items: center; gap: 11px; padding: 10px 12px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; color: var(--color-font); transition: box-shadow @transition-fast, transform @transition-fast; &:hover { box-shadow: 0 8px 18px rgba(0, 0, 0, .1); transform: translateY(-2px); } :global(.svg-icon) { width: 22px; height: 22px; color: var(--color-primary); } span { display: flex; flex-flow: column nowrap; gap: 3px; } strong { font-size: 13px; } small { color: var(--color-font-label); font-size: 11px; } } }
@media (max-width: 650px) { .actions { grid-template-columns: 1fr; } }
</style>
