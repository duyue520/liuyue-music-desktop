import { describe, expect, it } from 'vitest'
import {
  MEMBERSHIP_ENTITLEMENTS,
  deriveMembershipState,
  resolveCachedMembership,
  type MembershipCache,
  type MembershipSnapshot,
} from '../../../src/renderer/services/membership'

const NOW = Date.parse('2026-07-29T08:00:00.000Z')

const createSnapshot = (overrides: Partial<MembershipSnapshot> = {}): MembershipSnapshot => ({
  liupaiId: null,
  trialStartedAt: null,
  expiresAt: null,
  source: null,
  ...overrides,
})

describe('membership state', () => {
  it('uses unconfigured when no membership backend is available', () => {
    expect(deriveMembershipState({
      configured: false,
      now: NOW,
      snapshot: null,
    })).toBe('unconfigured')
  })

  it('uses basic when the configured account has no active period', () => {
    expect(deriveMembershipState({
      configured: true,
      now: NOW,
      snapshot: createSnapshot(),
    })).toBe('basic')
  })

  it('distinguishes an active trial from a paid member', () => {
    expect(deriveMembershipState({
      configured: true,
      now: NOW,
      snapshot: createSnapshot({
        trialStartedAt: '2026-07-28T08:00:00.000Z',
        expiresAt: '2026-07-31T08:00:00.000Z',
        source: 'trial',
      }),
    })).toBe('trial')

    expect(deriveMembershipState({
      configured: true,
      now: NOW,
      snapshot: createSnapshot({
        expiresAt: '2026-08-29T08:00:00.000Z',
        source: 'manual',
      }),
    })).toBe('member')
  })

  it('never treats third-party playback as a membership entitlement', () => {
    expect(MEMBERSHIP_ENTITLEMENTS).toEqual([
      'exclusive-themes',
      'appearance-presets',
      'batch-tools',
    ])
    expect(MEMBERSHIP_ENTITLEMENTS.join(' ')).not.toMatch(/play|song|music|source|download/i)
  })
})

describe('24 hour offline membership cache', () => {
  const cache: MembershipCache = {
    cachedAt: NOW,
    snapshot: createSnapshot({
      liupaiId: 'LP-7K4M-9Q2D',
      expiresAt: '2026-08-29T08:00:00.000Z',
      source: 'manual',
    }),
  }

  it('accepts a cache that is no more than 24 hours old', () => {
    expect(resolveCachedMembership(cache, NOW + (24 * 60 * 60 * 1000))).toEqual(cache.snapshot)
  })

  it('rejects an expired cache and a cache timestamp from the future', () => {
    expect(resolveCachedMembership(cache, NOW + (24 * 60 * 60 * 1000) + 1)).toBeNull()
    expect(resolveCachedMembership(cache, NOW - 1)).toBeNull()
  })
})
