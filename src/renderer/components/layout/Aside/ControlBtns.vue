<template>
  <div ref="dom_btns" :class="$style.controlBtn">
    <button type="button" :class="[$style.btn, $style.close]" :aria-label="$t('close')" ignore-tip :title="$t('close')" @click="closeWindow">
      <svg :class="$style.controlBtniIcon" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" width="100%" viewBox="0 0 24 24" space="preserve">
        <use xlink:href="#icon-window-close" />
      </svg>
    </button>
    <button type="button" :class="[$style.btn, $style.min]" :aria-label="$t('min')" ignore-tip :title="$t('min')" @click="minWindow">
      <svg :class="$style.controlBtniIcon" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" width="100%" viewBox="0 0 24 24" space="preserve">
        <use xlink:href="#icon-window-minimize" />
      </svg>
    </button>
    <button type="button" :class="[$style.btn, $style.max]" :aria-label="$t(isWindowMaximized ? 'restore' : 'max')" ignore-tip :title="$t(isWindowMaximized ? 'restore' : 'max')" @click="toggleMaxWindow">
      <svg-icon v-if="isWindowMaximized" :class="$style.controlBtniIcon" name="window-restore-2" />
      <svg-icon v-else :class="$style.controlBtniIcon" name="window-maximize-2" />
    </button>
    <button type="button" :class="[$style.btn, $style.fullscreen]" :aria-label="$t(isFullscreen ? 'fullscreen_exit' : 'fullscreen_enter')" ignore-tip :title="$t(isFullscreen ? 'fullscreen_exit' : 'fullscreen_enter')" @click="toggleMainWindowFullscreen">
      <svg-icon :class="$style.controlBtniIcon" :name="isFullscreen ? 'fullscreen-exit' : 'fullscreen'" />
    </button>
  </div>
</template>

<script setup>
import { minWindow, maxWindow, closeWindow } from '@renderer/utils/ipc'
import { toggleMainWindowFullscreen } from '@renderer/utils/fullscreen'
import { onMounted, onBeforeUnmount, ref, useCssModule } from '@common/utils/vueTools'
// import { getRandom } from '../../utils'
import { isFullscreen } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'

const dom_btns = ref()
const isWindowMaximized = ref(appSetting['common.windowMaximized'])

const cssModule = useCssModule()

const toggleMaxWindow = async() => {
  isWindowMaximized.value = await maxWindow()
}

const handle_focus = () => {
  if (!dom_btns.value) return
  dom_btns.value.classList.remove(cssModule.hover)
}
const handle_mouseenter = () => {
  dom_btns.value.classList.add(cssModule.hover)
}
const handle_mouseleave = () => {
  dom_btns.value.classList.remove(cssModule.hover)
}


onMounted(() => {
  window.app_event.on('focus', handle_focus)
  dom_btns.value.addEventListener('mouseenter', handle_mouseenter)
  dom_btns.value.addEventListener('mouseleave', handle_mouseleave)
})
onBeforeUnmount(() => {
  window.app_event.off('focus', handle_focus)
  dom_btns.value.removeEventListener('mouseenter', handle_mouseenter)
  dom_btns.value.removeEventListener('mouseleave', handle_mouseleave)
})

</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

@control-btn-width: @height-toolbar * .22;
@control-btn-height: 6%;
.controlBtn {
  box-sizing: border-box;
  padding: 0 7px;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  width: 100%;
  height: @control-btn-height;
  -webkit-app-region: no-drag;
  opacity: .5;
  transition: opacity @transition-normal;
  &.hover {
    opacity: .8;
    .controlBtniIcon {
      opacity: 1;
    }
  }

}
.btn {
  position: relative;
  width: @control-btn-width;
  height: @control-btn-width;
  background: none;
  border: none;
  display: flex;
  // justify-content: center;
  // align-items: center;
  outline: none;
  padding: 1px;
  cursor: pointer;
  border-radius: 50%;
  color: var(--color-font);

  &.min {
    background-color: var(--color-btn-min);
  }
  &.max, &.fullscreen {
    background-color: var(--color-primary);
  }
  &.close {
    background-color: var(--color-btn-close);
  }
}

.controlBtniIcon {
  opacity: 0;
  transition: opacity 0.2s ease-in-out;
}


</style>
