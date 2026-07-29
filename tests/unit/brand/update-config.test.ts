import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BRAND } from '../../../src/common/brand'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('Liupai update configuration', () => {
  it('keeps updates disabled until an owned release source is configured', () => {
    expect(BRAND.update.enabled).toBe(false)
    expect(BRAND.update.versionUrl).toBe('')
    expect(BRAND.update.releasesUrl).toBe('')
  })

  it('does not query or open upstream release services', () => {
    const updateService = readSource('src/renderer/utils/update.js')
    const updateModal = readSource('src/renderer/components/layout/UpdateModal.vue')

    expect(updateService).not.toMatch(/lyswhut|lx-music-desktop-version-info|stsky|gitee\.com/i)
    expect(updateModal).not.toMatch(/github\.com\/lyswhut|lyswhut\.github\.io/i)
  })

  it('guards startup and agreement update checks with the configured channel', () => {
    const appStartup = readSource('src/renderer/core/useApp/index.ts')
    const pactModal = readSource('src/renderer/components/layout/PactModal.vue')
    const updateModal = readSource('src/renderer/components/layout/UpdateModal.vue')

    expect(appStartup).toContain('BRAND.update.enabled')
    expect(pactModal).toContain('BRAND.update.enabled')
    expect(pactModal).not.toContain('window.setTimeout(checkUpdate')
    expect(updateModal).toContain('v-if="updateEnabled"')
  })
})
