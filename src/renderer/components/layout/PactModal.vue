<template>
  <material-modal
    :show="!isAgreePact || isShowPact"
    max-width="560px"
    width="calc(100% - 32px)"
    :bg-close="isAgreePact"
    :close-btn="isAgreePact"
    @close="handleClose(false)"
  >
    <main
      role="dialog"
      aria-modal="true"
      aria-labelledby="pact-title"
      :class="$style.main"
    >
      <h2 id="pact-title">流月首次使用须知</h2>
      <p :class="$style.intro">流月免费、开源，无需注册账号，数据默认保存在本机。</p>
      <ul :class="$style.summary">
        <li>
          <strong>本地优先</strong>
          <span>播放记录、歌单、设置和用户导入的扩展默认保存在本机。</span>
        </li>
        <li>
          <strong>合法使用</strong>
          <span>请确保本地文件、自定义接口和歌单来源合法，并尊重内容版权。</span>
        </li>
        <li>
          <strong>开源许可</strong>
          <span>本软件基于 lx-music-desktop 修改，上游代码依据 Apache License 2.0 授权。</span>
        </li>
      </ul>
      <div :class="$style.legalLinks">
        <button type="button" @click="openUrl('https://www.apache.org/licenses/LICENSE-2.0')">查看完整许可</button>
      </div>
      <p :class="$style.note">继续使用即表示你同意遵守适用法律与开源许可。</p>
      <div v-if="!isAgreePact" :class="$style.btns">
        <base-btn :class="$style.btn" @click="handleClose(true)">退出软件</base-btn>
        <base-btn :class="$style.btn" :disabled="!btnEnable" @click="handleClick">同意并继续 {{ timeStr }}</base-btn>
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

const PACT_WAIT_MS = 4000
const TIMER_TICK_MS = 100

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
      timerId: null,
      unlockAt: 0,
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
      if (n) {
        this.clearTimer()
        return
      }
      this.time = 4
      this.startTimer()
    },
  },
  mounted() {
    this.$nextTick(() => {
      if (!this.isAgreePact) {
        this.startTimer()
      }
    })
  },
  beforeUnmount() {
    this.clearTimer()
  },
  methods: {
    handleClick() {
      this.clearTimer()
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
    startTimer() {
      this.clearTimer()
      this.unlockAt = Date.now() + PACT_WAIT_MS
      this.time = Math.ceil(PACT_WAIT_MS / 1000)
      this.timerId = window.setInterval(() => {
        const remaining = Math.max(0, this.unlockAt - Date.now())
        this.time = Math.ceil(remaining / 1000)
        if (remaining == 0) this.clearTimer()
      }, TIMER_TICK_MS)
    },
    clearTimer() {
      if (this.timerId == null) return
      window.clearInterval(this.timerId)
      this.timerId = null
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.main {
  box-sizing: border-box;
  width: 100%;
  padding: 18px 22px 20px;
  min-height: 0;
  display: flex;
  flex-flow: column nowrap;

  h2 {
    font-size: 18px;
    color: var(--color-font);
    line-height: 1.3;
    text-align: center;
  }
}

.intro {
  margin-top: 8px;
  color: var(--color-font-label);
  font-size: 13px;
  line-height: 1.5;
  text-align: center;
}

.summary {
  display: grid;
  gap: 12px;
  margin-top: 18px;

  li {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr);
    align-items: start;
    gap: 10px;
  }

  strong {
    color: var(--color-primary-dark-100);
    font-size: 14px;
    line-height: 1.55;
  }

  span {
    color: var(--color-font);
    font-size: 13px;
    line-height: 1.55;
  }
}

.legalLinks {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-top: 16px;

  button {
    border: none;
    padding: 3px 0;
    color: var(--color-primary-dark-100);
    background: transparent;
    cursor: pointer;
    font-size: 13px;
    line-height: 1.4;
    text-decoration: underline;
    text-underline-offset: 3px;

    &:focus-visible {
      border-radius: 3px;
      outline: 2px solid var(--color-primary);
      outline-offset: 3px;
    }
  }
}

.note {
  margin-top: 12px;
  color: var(--color-font-label);
  font-size: 12px;
  line-height: 1.5;
}

.btns {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
}

.btn {
  display: block;
  width: 50%;
  min-height: 44px;
}


</style>
