import { describe, expect, it } from 'vitest'
import {
  getPaymentAssetUrl,
  type PaymentChannel,
} from '../../../src/renderer/services/membership'

describe('payment assets', () => {
  it.each<PaymentChannel>(['wechat', 'alipay'])('does not create a broken %s image URL when the file is missing', channel => {
    expect(getPaymentAssetUrl(channel, 'D:\\app\\resources', () => false)).toBeNull()
  })

  it('uses a local file URL only when the configured asset exists', () => {
    const url = getPaymentAssetUrl('wechat', 'D:\\app\\resources', candidate => candidate.endsWith('payment\\wechat.png'))

    expect(url).toBe('file:///D:/app/resources/payment/wechat.png')
  })
})
