<template>
  <section :class="$style.section" aria-labelledby="public-audio-title">
    <div :class="$style.heading"><h2 id="public-audio-title">公共内容</h2></div>
    <div v-if="items.length" :class="$style.list">
      <article v-for="item in items" :key="item.id" :class="$style.item">
        <span :class="$style.copy"><strong>{{ item.title }}</strong><small>{{ item.artist }} · {{ item.source }}</small></span>
      </article>
    </div>
    <p v-else :class="$style.empty">{{ online ? '公共音频目录尚未接入。' : '离线时不显示公共内容。' }}</p>
  </section>
</template>

<script lang="ts" setup>
import type { PublicAudioItem } from './homeState'

defineProps<{ items: PublicAudioItem[], online: boolean }>()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.section { padding-top: 30px; padding-bottom: 34px; }.heading { margin-bottom: 12px; h2 { font-size: 17px; } }.list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }.item { min-height: 52px; padding: 10px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; }.copy { display: flex; min-width: 0; flex-flow: column nowrap; gap: 4px; strong, small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } strong { font-size: 13px; } small { color: var(--color-font-label); font-size: 11px; } }.empty { min-height: 34px; color: var(--color-font-label); font-size: 13px; } @media (max-width: 920px) { .list { grid-template-columns: 1fr; } }
</style>
