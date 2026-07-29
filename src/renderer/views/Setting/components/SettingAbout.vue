<template lang="pug">
dt#about 关于流拍
dd
  .p.small
    strong 流拍
    | &nbsp;是一款桌面音乐管理与播放工具。
  .p.small
    | 跟着节拍，发现新鲜。
  .p.small
    | 品牌、原创图标、原创主题、会员系统和运营功能由流拍软件运营者维护。
  .p.small
    | 本软件包含对&nbsp;
    span.hover.underline(:aria-label="$t('setting__click_open')" @click="openUrl('https://github.com/lyswhut/lx-music-desktop')") lyswhut/lx-music-desktop
    | &nbsp;的修改和扩展，上游代码依据 Apache License 2.0 授权。
  br
  .p.small
    base-btn(min @click="handleShowPact") 流拍软件使用许可协议
    | &nbsp;安装包同时附带开源及第三方许可说明。
</template>

<script>
// import { ref, onBeforeUnmount } from '@common/utils/vueTools'
import { isShowPact } from '@renderer/store'
import { openUrl } from '@common/utils/electron'

export default {
  name: 'SettingAbout',
  setup() {
    const handleShowPact = () => {
      isShowPact.value = true
    }
    return {
      openUrl,
      handleShowPact,
    }
  },
}
</script>
