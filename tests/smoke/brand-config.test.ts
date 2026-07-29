import { describe, expect, it } from 'vitest'
import { BRAND } from '../../src/common/brand'

describe('brand configuration', () => {
  it('uses the confirmed product identity', () => {
    expect(BRAND.name).toBe('流月')
    expect(BRAND.productName).toBe('liuyue')
    expect(BRAND.appId).toBe('cn.liuyue.music.desktop')
    expect(BRAND.protocol).toBe('liuyue')
    expect(BRAND.tagline).toBe('跟着节拍，发现新鲜')
  })

  it('keeps membership pricing in one configuration object', () => {
    expect(BRAND.pricing).toEqual({
      trialDays: 3,
      firstMonth: 3.9,
      monthly: 4.9,
    })
  })
})
