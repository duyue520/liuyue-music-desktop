<template>
  <section v-if="duplicates.length || failures.length" :class="$style.review">
    <details v-if="duplicates.length">
      <summary>发现 {{ duplicates.length }} 个重复路径</summary>
      <p>重复项仅作标记，不会删除任何本地文件。</p>
      <ul><li v-for="path in duplicates" :key="path">{{ path }}</li></ul>
    </details>
    <details v-if="failures.length">
      <summary>{{ failures.length }} 个位置未能读取</summary>
      <ul><li v-for="failure in failures" :key="`${failure.path}:${failure.reason}`"><strong>{{ failure.path }}</strong><span>{{ failure.reason }}</span></li></ul>
    </details>
  </section>
</template>

<script setup lang="ts">
defineProps<{ duplicates: string[], failures: LX.LocalScanFailure[] }>()
</script>

<style lang="less" module>
.review { padding-top: 18px; }
.review details + details { margin-top: 9px; }
.review summary { color: var(--color-font); cursor: pointer; font-size: 13px; font-weight: 600; }
.review p, .review li { color: var(--color-font-label); font-size: 12px; line-height: 1.6; }
.review p { margin: 6px 0; }
.review ul { max-height: 124px; margin: 6px 0 0; overflow: auto; padding-left: 18px; }
.review li { overflow-wrap: anywhere; }
.review li span { display: block; color: var(--color-primary); }
</style>
