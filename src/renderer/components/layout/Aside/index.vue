<template>
  <div :class="[$style.aside, { [$style.fullscreen]: isFullscreen }]">
    <ControlBtns v-if="appSetting['common.controlBtnPosition'] == 'left'" />
    <div :class="$style.brand">
      <span :class="$style.brandMark"><svg-icon name="music" /></span>
      <span :class="$style.brandName">流月</span>
    </div>
    <NavBar />
  </div>
</template>

<script setup>
import { isFullscreen } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'

import ControlBtns from './ControlBtns.vue'
import NavBar from './NavBar.vue'

</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.aside {
  // box-shadow: 0 0 5px rgba(0, 0, 0, .3);
  transition: @transition-normal;
  transition-property: background-color;
  // background-color: @color-theme-sidebar;
  // background-color: @color-aside-background;
  // border-right: 2px solid var(--color-primary);
  -webkit-app-region: drag;
  -webkit-user-select: none;
  display: flex;
  flex-flow: column nowrap;

  &.fullscreen {
    -webkit-app-region: no-drag;
    .brand {
      display: none;
    }
  }
}

.brand {
  box-sizing: border-box;
  display: flex;
  height: 54px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--color-nav-font);
  flex: none;
}

.brandMark {
  display: flex;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: var(--color-primary-light-300-alpha-700);
  color: var(--color-primary-dark-100);

  :global(.svg-icon) {
    width: 15px;
    height: 15px;
  }
}

.brandName {
  font-size: 13px;
  font-weight: 700;
}

</style>
