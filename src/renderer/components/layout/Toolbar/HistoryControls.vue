<template>
  <nav :class="$style.history" :aria-label="$t('history_navigation')">
    <button type="button" :aria-label="$t('history_back')" :title="$t('history_back')" @click="goBack">
      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" aria-hidden="true">
        <use xlink:href="#icon-left" />
      </svg>
    </button>
    <button type="button" :aria-label="$t('history_forward')" :title="$t('history_forward')" @click="goForward">
      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" aria-hidden="true">
        <use xlink:href="#icon-right" />
      </svg>
    </button>
  </nav>
</template>

<script setup>
import { useRouter } from '@common/utils/vueRouter'

const router = useRouter()
const goBack = () => {
  router.back()
}
const goForward = () => {
  router.forward()
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.history {
  display: flex;
  flex: none;
  align-items: center;
  gap: 3px;
  margin-right: 9px;
  -webkit-app-region: no-drag;

  button {
    display: flex;
    width: 30px;
    height: 30px;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--color-font-label);
    cursor: pointer;
    transition: background-color @transition-fast, color @transition-fast, transform @transition-fast;

    &:hover {
      background: var(--color-primary-light-500-alpha-500);
      color: var(--color-primary-dark-100);
    }

    &:active {
      transform: scale(.94);
    }

    &:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }
  }

  svg {
    width: 13px;
    height: 13px;
  }
}
</style>
