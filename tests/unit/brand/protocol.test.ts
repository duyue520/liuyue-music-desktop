import { describe, expect, it } from 'vitest'
import { BRAND } from '../../../src/common/brand'
import { URL_SCHEME_RXP } from '../../../src/common/constants'

describe('liuyue protocol', () => {
  it('accepts liuyue deep links', () => {
    expect(BRAND.protocol).toBe('liuyue')
    expect(URL_SCHEME_RXP.test('liuyue://open/list')).toBe(true)
  })

  it('does not claim the old public protocol', () => {
    expect(URL_SCHEME_RXP.test('lxmusic://open/list')).toBe(false)
  })
})
