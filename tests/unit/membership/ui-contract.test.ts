import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('membership UI contract', () => {
  it('registers a dedicated membership route and sidebar entry', () => {
    expect(readSource('src/renderer/router.ts')).toContain("path: '/membership'")
    expect(readSource('src/renderer/components/layout/Aside/NavBar.vue')).toContain("to: '/membership'")
    expect(readSource('src/renderer/components/layout/Aside/NavBar.vue')).toContain('#icon-liupai-membership')
  })

  it('shows honest launch pricing and unconfigured fallback copy', () => {
    const page = readSource('src/renderer/views/Membership/index.vue')

    expect(page).toContain("membership__trial_offer")
    expect(page).toContain("membership__first_month_price")
    expect(page).toContain("membership__monthly_price")
    expect(page).toContain("membership__service_unconfigured")
    expect(page).toContain("membership__payment_unconfigured")
  })

  it('packages optional payment assets without adding playback interception', () => {
    expect(readSource('build-config/build-pack.js')).toContain("'./resources/payment'")

    const service = readSource('src/renderer/services/membership/index.ts')
    expect(service).not.toMatch(/usePlayer|playMusic|musicSdk|musicUrl|@renderer\/core\/usePlay/i)
  })

  it('does not simulate account, purchase, redemption, or entitlement', () => {
    const page = readSource('src/renderer/views/Membership/index.vue')

    expect(page).not.toContain('LP-')
    expect(page).not.toContain('showManualNotice')
    expect(page).toContain(':disabled="true"')
    expect(page).toContain('membership__account_unavailable')
    expect(page).toContain('membership__service_unconfigured')
  })
})
