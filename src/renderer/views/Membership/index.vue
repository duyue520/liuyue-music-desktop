<template>
  <div :class="$style.membership">
    <header :class="$style.header">
      <div>
        <p :class="$style.eyebrow">{{ $t('membership__eyebrow') }}</p>
        <h1>{{ $t('membership') }}</h1>
        <p :class="$style.subtitle">{{ $t('membership__subtitle') }}</p>
      </div>
      <div :class="$style.status">
        <span :class="$style.statusDot" />
        <div>
          <strong>{{ $t('membership__service_unconfigured') }}</strong>
          <span>{{ $t('membership__service_unconfigured_desc') }}</span>
        </div>
      </div>
    </header>

    <main :class="$style.content">
      <section :class="[$style.card, $style.offer]">
        <div :class="$style.cardHead">
          <div>
            <span :class="$style.kicker">{{ $t('membership__trial_offer') }}</span>
            <h2>{{ $t('membership__light_plan') }}</h2>
          </div>
          <span :class="$style.badge">{{ $t('membership__manual_activation') }}</span>
        </div>
        <div :class="$style.prices">
          <div>
            <span>{{ $t('membership__first_month_price') }}</span>
            <strong>¥3.9</strong>
          </div>
          <div>
            <span>{{ $t('membership__monthly_price') }}</span>
            <strong>¥4.9</strong>
          </div>
        </div>
        <p :class="$style.note">{{ $t('membership__benefits_notice') }}</p>
        <base-btn @click="showManualNotice">{{ $t('membership__activate_action') }}</base-btn>
        <p v-if="notice" :class="$style.actionNotice" role="status">{{ notice }}</p>
      </section>

      <section :class="[$style.card, $style.payment]">
        <div :class="$style.cardHead">
          <div>
            <span :class="$style.kicker">{{ $t('membership__payment_title') }}</span>
            <h2>{{ paymentLabel }}</h2>
          </div>
        </div>
        <base-tab v-model="paymentChannel" :class="$style.tabs" :list="paymentTabs" align="left" />
        <div :class="$style.qrArea">
          <img v-if="paymentAssetUrl" :src="paymentAssetUrl" :alt="paymentLabel">
          <div v-else :class="$style.qrEmpty">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <use xlink:href="#icon-liupai-membership" />
            </svg>
            <strong>{{ $t('membership__payment_unconfigured') }}</strong>
            <span>{{ $t('membership__payment_unconfigured_desc') }}</span>
          </div>
        </div>
        <p :class="$style.note">{{ $t('membership__payment_manual_notice') }}</p>
      </section>

      <section :class="[$style.card, $style.account]">
        <div :class="$style.cardHead">
          <div>
            <span :class="$style.kicker">{{ $t('membership__account_title') }}</span>
            <h2>{{ $t('membership__liupai_id') }}</h2>
          </div>
          <span :class="$style.statePill">{{ $t('membership__state_unconfigured') }}</span>
        </div>
        <div :class="$style.idRow">
          <code>LP-••••-••••</code>
          <base-btn min disabled>{{ $t('membership__copy') }}</base-btn>
        </div>

        <div :class="$style.formBlock">
          <label for="membership-code">{{ $t('membership__redeem_title') }}</label>
          <div :class="$style.inlineForm">
            <base-input
              id="membership-code"
              v-model="activationCode"
              :placeholder="$t('membership__redeem_placeholder')"
              :disabled="true"
            />
            <base-btn disabled>{{ $t('membership__redeem_action') }}</base-btn>
          </div>
          <span>{{ $t('membership__redeem_unavailable') }}</span>
        </div>

        <div :class="$style.devices">
          <div>
            <strong>{{ $t('membership__devices_title') }}</strong>
            <span>{{ $t('membership__devices_limit') }}</span>
          </div>
          <span :class="$style.deviceState">{{ $t('membership__devices_unavailable') }}</span>
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts">
import { computed, ref } from '@common/utils/vueTools'
import { useI18n } from '@root/lang'
import {
  getPaymentAssetUrl,
  type PaymentChannel,
} from '@renderer/services/membership'

export default {
  name: 'Membership',
  setup() {
    const t = useI18n()
    const paymentChannel = ref<PaymentChannel>('wechat')
    const activationCode = ref('')
    const notice = ref('')
    const paymentTabs = computed(() => [
      { id: 'wechat', label: t('membership__payment_wechat') },
      { id: 'alipay', label: t('membership__payment_alipay') },
    ])
    const paymentAssetUrl = computed(() => getPaymentAssetUrl(paymentChannel.value))
    const paymentLabel = computed(() => paymentChannel.value === 'wechat'
      ? t('membership__payment_wechat')
      : t('membership__payment_alipay'))

    const showManualNotice = () => {
      notice.value = t('membership__manual_notice')
    }

    return {
      activationCode,
      notice,
      paymentAssetUrl,
      paymentChannel,
      paymentLabel,
      paymentTabs,
      showManualNotice,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.membership {
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
  padding: 20px 24px 24px;
  color: var(--color-font);
}

.header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 16px;

  h1 {
    margin: 2px 0 4px;
    font-size: 24px;
    font-weight: 700;
  }
}

.eyebrow,
.kicker {
  margin: 0;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
}

.subtitle {
  margin: 0;
  color: var(--color-font-label);
  font-size: 13px;
}

.status {
  display: flex;
  align-items: center;
  gap: 9px;
  max-width: 390px;
  padding: 8px 10px;
  border: 1px solid var(--color-primary-alpha-300);
  border-radius: 6px;
  background: var(--color-primary-light-1000-alpha-700);
  font-size: 12px;

  > div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  span:last-child {
    color: var(--color-font-label);
  }
}

.statusDot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e2a329;
}

.content {
  display: grid;
  grid-template-columns: minmax(220px, .9fr) minmax(240px, 1fr) minmax(280px, 1.2fr);
  gap: 12px;
  align-items: stretch;
}

.card {
  box-sizing: border-box;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--color-primary-alpha-200);
  border-radius: 8px;
  background: var(--color-primary-light-1000-alpha-700);
}

.cardHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;

  h2 {
    margin: 3px 0 0;
    font-size: 17px;
  }
}

.badge,
.statePill {
  flex: none;
  padding: 3px 7px;
  border-radius: 6px;
  color: var(--color-primary);
  background: var(--color-primary-alpha-100);
  font-size: 11px;
}

.prices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;

  > div {
    padding: 10px;
    border-radius: 6px;
    background: var(--color-primary-background);
  }

  span,
  strong {
    display: block;
  }

  span {
    margin-bottom: 3px;
    color: var(--color-font-label);
    font-size: 11px;
  }

  strong {
    font-size: 22px;
  }
}

.note {
  margin: 10px 0;
  color: var(--color-font-label);
  font-size: 12px;
  line-height: 1.55;
}

.actionNotice {
  margin: 8px 0 0;
  color: var(--color-primary);
  font-size: 12px;
}

.tabs {
  margin: -6px 0 6px;

  :global(ul) {
    gap: 20px;
    padding: 0;
  }
}

.qrArea {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 152px;
  border-radius: 6px;
  background: var(--color-primary-background);

  img {
    width: 136px;
    height: 136px;
    object-fit: contain;
  }
}

.qrEmpty {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 5px;
  color: var(--color-font-label);
  font-size: 11px;
  text-align: center;

  svg {
    width: 30px;
    height: 30px;
    color: var(--color-primary);
  }

  strong {
    color: var(--color-font);
    font-size: 13px;
  }
}

.idRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px;
  border-radius: 6px;
  background: var(--color-primary-background);

  code {
    min-width: 0;
    overflow: hidden;
    font-size: 16px;
    text-overflow: ellipsis;
  }
}

.formBlock {
  margin-top: 14px;

  label,
  > span {
    display: block;
  }

  label {
    margin-bottom: 7px;
    font-size: 12px;
    font-weight: 700;
  }

  > span {
    margin-top: 6px;
    color: var(--color-font-label);
    font-size: 11px;
  }
}

.inlineForm {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 7px;

  input {
    box-sizing: border-box;
    width: 100%;
  }
}

.devices {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--color-primary-alpha-200);
  font-size: 12px;

  > div {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  span {
    color: var(--color-font-label);
  }
}

.deviceState {
  flex: none;
}

@media (max-width: 980px) {
  .content {
    grid-template-columns: 1fr 1fr;
  }

  .account {
    grid-column: 1 / -1;
  }
}

@media (max-width: 720px) {
  .membership {
    padding: 16px;
  }

  .header {
    align-items: stretch;
    flex-direction: column;
    gap: 10px;
  }

  .content {
    grid-template-columns: 1fr;
  }

  .account {
    grid-column: auto;
  }
}
</style>
