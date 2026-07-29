export type MembershipState = 'basic' | 'trial' | 'member' | 'unconfigured'

export type MembershipSource = 'trial' | 'manual' | 'code'

export interface MembershipSnapshot {
  liupaiId: string | null
  trialStartedAt: string | null
  expiresAt: string | null
  source: MembershipSource | null
}

export interface MembershipCache {
  cachedAt: number
  snapshot: MembershipSnapshot
}

export type PaymentChannel = 'wechat' | 'alipay'
