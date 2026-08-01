<template>
  <section :class="$style.section" aria-labelledby="source-status-title">
    <div :class="$style.heading"><h2 id="source-status-title">音源状态</h2></div>
    <router-link to="/source-center" :class="$style.status">
      <svg-icon name="nav-source" />
      <span :class="$style.copy"><strong>我的扩展</strong><small>已导入 {{ sourceCount }} 个</small></span>
      <span :class="[$style.network, online ? $style.online : $style.offline]">{{ online ? '网络已连接' : '当前离线' }}</span>
    </router-link>
  </section>
</template>

<script lang="ts" setup>
defineProps<{ sourceCount: number, online: boolean }>()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.section { padding-top: 30px; }
.heading { margin-bottom: 12px; h2 { font-size: 17px; } }
.status { display: flex; min-height: 60px; align-items: center; gap: 11px; padding: 9px 12px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; color: var(--color-font); transition: box-shadow @transition-fast, transform @transition-fast; &:hover { box-shadow: 0 8px 18px rgba(0, 0, 0, .1); transform: translateY(-2px); } > :global(.svg-icon) { width: 22px; height: 22px; color: var(--color-primary); } }
.copy { display: flex; min-width: 0; flex: 1; flex-flow: column nowrap; gap: 3px; strong { font-size: 13px; } small { color: var(--color-font-label); font-size: 11px; } }
.network { flex: none; font-size: 11px; }.online { color: var(--color-primary); }.offline { color: var(--color-font-label); }
</style>
