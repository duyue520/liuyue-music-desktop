<template>
  <router-link
    :to="to"
    :class="[$style.link, { [$style.active]: active, [$style.compact]: compact }]"
    :aria-label="label"
    :aria-current="active ? 'page' : undefined"
    :title="label"
  >
    <svg :class="$style.icon" viewBox="0 0 24 24" aria-hidden="true">
      <use :href="icon" :xlink:href="icon" />
    </svg>
    <span v-if="!compact" :class="$style.label">{{ label }}</span>
  </router-link>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  to: string
  icon: string
  label: string
  active?: boolean
  compact?: boolean
}>(), {
  active: false,
  compact: false,
})
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.link {
  position: relative;
  display: flex;
  width: 100%;
  height: 44px;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 2px;
  padding: 4px 4px 3px;
  border-radius: 6px;
  color: var(--color-nav-font);
  outline: none;
  opacity: .72;
  transition: background-color @transition-fast, color @transition-fast, opacity @transition-fast, transform @transition-fast;

  &::before {
    position: absolute;
    left: 0;
    width: 3px;
    height: 18px;
    border-radius: 0 3px 3px 0;
    background: var(--color-primary);
    content: '';
    opacity: 0;
    transform: scaleY(.45);
    transition: opacity @transition-fast, transform @transition-fast;
  }

  &:hover {
    background: var(--color-primary-light-400-alpha-500);
    opacity: 1;
  }

  &:active {
    transform: scale(.97);
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 2px var(--color-primary);
    opacity: 1;
  }
}

.active {
  background: var(--color-primary-light-300-alpha-700);
  color: var(--color-primary-dark-100);
  opacity: 1;

  &::before {
    opacity: 1;
    transform: scaleY(1);
  }
}

.icon {
  flex: none;
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.label {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  font-size: 10px;
  line-height: 1.1;
  text-align: center;
  text-overflow: clip;
  white-space: nowrap;
}

.compact {
  gap: 0;
}
</style>
