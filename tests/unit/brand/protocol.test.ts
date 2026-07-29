import { describe, expect, it } from 'vitest'
import { BRAND } from '../../../src/common/brand'
import { URL_SCHEME_RXP } from '../../../src/common/constants'

describe('liupai protocol', () => {
  it('accepts liupai deep links', () => {
    expect(BRAND.protocol).toBe('liupai')
    expect(URL_SCHEME_RXP.test('liupai://open/list')).toBe(true)
  })

  it('does not claim the old public protocol', () => {
    expect(URL_SCHEME_RXP.test('lxmusic://open/list')).toBe(false)
  })
})
