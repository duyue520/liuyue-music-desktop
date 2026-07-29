<template>
  <material-modal :show="!isAgreePact || isShowPact" max-width="70%" :bg-close="isAgreePact" :close-btn="isAgreePact" @close="handleClose(false)">
    <main :class="$style.main">
      <h2>流拍软件使用许可协议</h2>
      <div class="select scroll" :class="$style.content">
        <template v-if="!isAgreePact"><p><strong>请在使用流拍前阅读并同意本协议。</strong></p><br></template>
        <p><strong>一、协议范围</strong></p><br>
        <p>本协议适用于流拍品牌、原创图标、原创主题、会员系统、运营服务及流拍软件运营者新增的其他功能。软件包含的开源代码和第三方组件继续适用各自许可证。</p><br>
        <p><strong>二、账号与会员</strong></p><br>
        <p>符合条件的新账号可以获得一次新人体验。会员期限、价格和权益以购买时的软件页面为准；会员到期后，用户仍可使用基础播放器功能。</p><br>
        <p>会员权益只覆盖流拍自行提供或已获得合法授权的主题、外观和应用增强功能，不代表用户购买任何第三方歌曲、歌词、封面或音乐服务的版权。</p><br>
        <p><strong>三、付款与卡密</strong></p><br>
        <p>首版可以展示微信或支付宝收款码。付款后由运营者核对实际到账并人工开通。客户端不会读取支付密码，也不会在未经确认时显示付款成功。</p><br>
        <p><strong>四、内容与合法使用</strong></p><br>
        <p>流拍是音乐管理与播放工具。用户导入的本地文件、自定义接口、歌单及其他内容，由用户自行确保来源和使用方式合法。请尊重版权并遵守所在地法律。</p><br>
        <p><strong>五、开源及第三方许可</strong></p><br>
        <p>本软件包含对&nbsp;<span class="hover underline" @click="openUrl('https://github.com/lyswhut/lx-music-desktop')">lx-music-desktop</span>&nbsp;的修改和扩展，上游代码依据&nbsp;<strong class="hover underline" @click="openUrl('https://www.apache.org/licenses/LICENSE-2.0')">Apache License 2.0</strong>&nbsp;授权。本协议不限制用户依据开源许可证已经获得的权利。</p><br>
        <p><strong>六、数据与隐私</strong></p><br>
        <p>为提供账号、一次性体验、设备管理、会员到期和卡密兑换，软件可以处理匿名 UID、流拍号、密码摘要、设备单向摘要、会员记录和必要审计记录。软件不要求用户提供支付密码或短信验证码。</p><br>
        <p><strong>七、免责与责任限制</strong></p><br>
        <p>流拍会尽合理努力维护自有功能，但不保证第三方接口、用户导入内容或外部平台永久可用。本协议中的免责和责任限制只在适用法律允许的范围内有效。</p><br>
        <p>完整协议和开源许可文件随安装包提供。继续使用即表示同意当前协议。</p>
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
      time: 20,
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
      this.time = 5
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
