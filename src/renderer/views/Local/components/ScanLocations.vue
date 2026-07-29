<template>
  <section :class="[$style.locations, { [$style.dragging]: dragging }]" @dragover.prevent="emit('drag-over', $event)" @dragleave="emit('drag-leave', $event)" @drop.prevent="emit('drop', $event)">
    <div :class="$style.copy">
      <p :class="$style.label">扫描位置</p>
      <p :class="$style.description">只读取你手动选择或拖入的本地音频文件，不连接任何在线音源。</p>
    </div>
    <div :class="$style.actions">
      <button type="button" :disabled="scanning" @click="emit('choose-folder')">扫描文件夹</button>
      <button type="button" :disabled="scanning" @click="emit('choose-files')">添加文件</button>
      <button v-if="recentPaths.length" type="button" :disabled="scanning" @click="emit('rescan')">重新扫描</button>
    </div>
    <p v-if="dragging" :class="$style.preview">松开即可预览 {{ previewCount }} 个文件</p>
    <div v-if="recentPaths.length" :class="$style.recent" aria-label="最近扫描位置">
      <span>最近位置</span>
      <span v-for="path in recentPaths" :key="path" :title="path">{{ path }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  recentPaths: string[]
  dragging: boolean
  previewCount: number
  scanning: boolean
}>()

const emit = defineEmits<{
  (event: 'choose-folder'): void
  (event: 'choose-files'): void
  (event: 'rescan'): void
  (event: 'drag-over', value: DragEvent): void
  (event: 'drag-leave', value: DragEvent): void
  (event: 'drop', value: DragEvent): void
}>()
</script>

<style lang="less" module>
.locations {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px 18px;
  padding: 18px 0;
  border-bottom: 1px solid var(--color-primary-light-500-alpha-500);
  transition: background-color .16s ease;
}

.dragging { background: var(--color-primary-light-300-alpha-700); }
.label { color: var(--color-font); font-size: 15px; font-weight: 600; }
.description { margin-top: 5px; color: var(--color-font-label); font-size: 12px; line-height: 1.5; }
.actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
.actions button { height: 32px; padding: 0 11px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 5px; background: transparent; color: var(--color-font); cursor: pointer; font-size: 12px; transition: background-color .16s ease, border-color .16s ease, transform .16s ease; }
.actions button:first-child { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-primary-dark-1000); }
.actions button:hover:not(:disabled) { border-color: var(--color-primary); background: var(--color-primary-light-300-alpha-700); }
.actions button:first-child:hover:not(:disabled) { background: var(--color-primary); filter: brightness(1.05); }
.actions button:active:not(:disabled) { transform: scale(.97); }
.actions button:disabled { cursor: default; opacity: .5; }
.preview { grid-column: 1 / -1; margin: -2px 0 0; color: var(--color-primary); font-size: 12px; }
.recent { display: flex; grid-column: 1 / -1; flex-wrap: wrap; gap: 6px 8px; color: var(--color-font-label); font-size: 11px; }
.recent span:not(:first-child) { max-width: 260px; overflow: hidden; padding: 3px 6px; border: 1px solid var(--color-primary-light-500-alpha-500); border-radius: 4px; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 720px) { .locations { grid-template-columns: 1fr; } .actions { justify-content: flex-start; } }
</style>
