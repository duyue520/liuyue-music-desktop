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

  it('has no commercial plan configuration', () => {
    expect(BRAND).not.toHaveProperty('pricing')
  })
})
