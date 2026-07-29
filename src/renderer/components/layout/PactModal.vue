<template>
  <material-modal :show="!isAgreePact || isShowPact" max-width="70%" :bg-close="isAgreePact" :close-btn="isAgreePact" @close="handleClose(false)">
    <main :class="$style.main">
      <h2>流月首次使用须知</h2>
      <div class="select scroll" :class="$style.content">
        <template v-if="!isAgreePact"><p><strong>流月免费、开源，无需注册账号。请先阅读以下摘要。</strong></p><br></template>
        <p><strong>一、本地优先</strong></p><br>
        <p>播放记录、歌单、设置和用户导入的扩展默认保存在本机。除非用户主动启用联网功能，流月不会要求登录或上传个人音乐库。</p><br>
        <p><strong>二、内容与合法使用</strong></p><br>
        <p>流月是音乐管理与播放工具。用户导入的本地文件、自定义接口、歌单及其他内容，由用户自行确保来源和使用方式合法。请尊重版权并遵守所在地法律。</p><br>
        <p><strong>三、开源及第三方许可</strong></p><br>
        <p>本软件包含对&nbsp;<span class="hover underline" @click="openUrl('https://github.com/lyswhut/lx-music-desktop')">lx-music-desktop</span>&nbsp;的修改和扩展，上游代码依据&nbsp;<strong class="hover underline" @click="openUrl('https://www.apache.org/licenses/LICENSE-2.0')">Apache License 2.0</strong>&nbsp;授权。本协议不限制用户依据开源许可证已经获得的权利。</p><br>
        <p><strong>四、免责与责任限制</strong></p><br>
        <p>流月会尽合理努力维护自有功能，但不保证第三方接口、用户导入内容或外部平台永久可用。本协议中的免责和责任限制只在适用法律允许的范围内有效。</p><br>
        <p>完整开源许可和第三方声明随安装包提供。继续使用即表示同意遵守上述规则。</p>
        <p v-if="!isAgreePact"><strong>接受请点击“同意”；不同意请退出软件。</strong></p>
      </div>
      <div v-if="!isAgreePact" :class="$style.btns">
        <base-btn :class="$style.btn" @click="handleClose(true)">{{ $t('not_agree') }}</base-btn>
        <base-btn :class="$style.btn" :disabled="!btnEnable" @click="handleClick">{{ $t('agree') }} {{ timeStr }}</base-btn>
      </div>
    </main>
  </material-modal>
</template>

<script>
import { checkUpdate, quitApp } from '@renderer/utils/ipc'
import { openUrl } from '@common/utils/electron'
import { isShowPact } from '@renderer/store'
import { appSetting, saveAgreePact } from '@renderer/store/setting'
import { computed } from '@common/utils/vueTools'
import { BRAND } from '@common/brand'

export default {
  setup() {
    const isAgreePact = computed(() => appSetting['common.isAgreePact'])

    return {
      isShowPact,
      isAgreePact,
      appSetting,
    }
  },
  data() {
    return {
      time: 4,
    }
  },
  computed: {
    btnEnable() {
      return this.time == 0
    },
    timeStr() {
      return this.btnEnable ? '' : `(${this.time})`
    },
  },
  watch: {
    isAgreePact(n) {
      if (n) return
      this.time = 4
      this.startTimeout()
    },
  },
  mounted() {
    this.$nextTick(() => {
      if (!this.isAgreePact) {
        this.startTimeout()
      }
    })
  },
  methods: {
    handleClick() {
      saveAgreePact(true)
      if (BRAND.update.enabled) {
        window.setTimeout(() => {
          checkUpdate()
        }, 2e3)
      }
    },
    handleClose(isExit) {
      if (isExit) {
        quitApp(true)
        return
      }
      isShowPact.value = false
    },
    openUrl(url) {
      void openUrl(url)
    },
    startTimeout() {
      window.setTimeout(() => {
        if (--this.time > 0) this.startTimeout()
      }, 1e3)
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.main {
  padding: 15px 8px 12px;
  min-width: 200px;
  min-height: 0;
  display: flex;
  flex-flow: column nowrap;
  justify-content: center;
  h2 {
    font-size: 16px;
    color: var(--color-font);
    line-height: 1.3;
    text-align: center;
  }
}

.content {
  flex: auto;
  margin: 15px 0;
  padding: 0 7px;
  h3 {
    font-weight: bold;
    line-height: 2;
  }
  p {
    line-height: 1.5;
    font-size: 14px;
    text-align: justify;
  }
}

.btns {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.btn {
  display: block;
  width: 48%;
  &:last-child {
    margin-bottom: 0;
  }
}


</style>
