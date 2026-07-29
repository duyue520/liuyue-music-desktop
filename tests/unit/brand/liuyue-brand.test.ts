import { describe, expect, it } from 'vitest'
import { BRAND } from '../../../src/common/brand'

describe('Liuyue brand', () => {
  it('exposes the approved product identifiers', () => {
    expect(BRAND.name).toBe('流月')
    expect(BRAND.productName).toBe('liuyue')
    expect(BRAND.appId).toBe('cn.liuyue.music.desktop')
    expect(BRAND.protocol).toBe('liuyue')
  })
})
