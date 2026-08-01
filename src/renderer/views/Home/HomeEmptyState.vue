<template>
  <section v-if="visible" :class="$style.empty" aria-label="开始使用流月">
    <svg-icon name="music" />
    <h2>从你的音乐开始</h2>
    <div :class="$style.actions">
      <router-link v-if="actions.includes('scan-local')" to="/local">扫描本地音乐</router-link>
    </div>
  </section>
</template>

<script lang="ts" setup>
defineProps<{ visible: boolean, actions: Array<'scan-local'> }>()
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.empty { display: flex; min-height: 148px; align-items: center; justify-content: center; flex-flow: column nowrap; gap: 10px; margin-top: 26px; border-top: 1px solid var(--color-primary-light-500-alpha-500); color: var(--color-font-label); text-align: center; :global(.svg-icon) { width: 30px; height: 30px; color: var(--color-primary); } h2 { color: var(--color-font); font-size: 17px; } }.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; a { padding: 8px 11px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 6px; color: var(--color-font); font-size: 12px; transition: box-shadow @transition-fast, transform @transition-fast; &:hover { box-shadow: 0 8px 18px rgba(0, 0, 0, .1); transform: translateY(-2px); } } }
</style>
