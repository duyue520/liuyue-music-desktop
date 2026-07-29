import type {
  MembershipCache,
  MembershipSnapshot,
  MembershipState,
} from './types'

export const MEMBERSHIP_CACHE_TTL = 24 * 60 * 60 * 1000

export const MEMBERSHIP_ENTITLEMENTS = Object.freeze([
  'exclusive-themes',
  'appearance-presets',
  'batch-tools',
] as const)

export const deriveMembershipState = ({
  configured,
  now,
  snapshot,
}: {
  configured: boolean
  now: number
  snapshot: MembershipSnapshot | null
}): MembershipState => {
  if (!configured) return 'unconfigured'
  if (snapshot?.expiresAt == null || Date.parse(snapshot.expiresAt) <= now) return 'basic'
  return snapshot.source === 'trial' ? 'trial' : 'member'
}

export const resolveCachedMembership = (
  cache: MembershipCache | null,
  now: number,
): MembershipSnapshot | null => {
  if (cache == null) return null
  const age = now - cache.cachedAt
  if (age < 0 || age > MEMBERSHIP_CACHE_TTL) return null
  return cache.snapshot
}
