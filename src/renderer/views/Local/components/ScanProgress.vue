<template>
  <section v-if="visible" :class="$style.progress" aria-live="polite">
    <div>
      <p>{{ scanning ? '正在整理本地文件' : '最近一次扫描已完成' }}</p>
      <span>{{ progress.accepted }} 个音频文件 / {{ progress.processed }} 个已检查</span>
    </div>
    <button v-if="scanning" type="button" @click="emit('cancel')">取消扫描</button>
  </section>
</template>

<script setup lang="ts">
defineProps<{ visible: boolean, scanning: boolean, progress: LX.LocalScanProgress }>()
const emit = defineEmits<(event: 'cancel') => void>()
</script>

<style lang="less" module>
.progress { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--color-primary-light-500-alpha-500); }
.progress p { color: var(--color-font); font-size: 13px; font-weight: 600; }
.progress span { display: block; margin-top: 3px; color: var(--color-font-label); font-size: 11px; }
.progress button { border: 0; background: transparent; color: var(--color-primary); cursor: pointer; font-size: 12px; }
</style>
