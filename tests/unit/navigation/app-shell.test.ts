import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import { normalizeRestoredRoute } from '@renderer/routerState'

const readSource = (path: string) => {
  try {
    return readFileSync(resolve(process.cwd(), path), 'utf8')
  } catch {
    return ''
  }
}

describe('Liuyue application shell', () => {
  it('restores valid routes and sends stale commercial routes home', () => {
    expect(normalizeRestoredRoute('/list')).toBe('/list')
    expect(normalizeRestoredRoute('/songList/detail')).toBe('/songList/detail')
    expect(normalizeRestoredRoute('/membership')).toBe('/home')
    expect(normalizeRestoredRoute('/does-not-exist')).toBe('/home')
    expect(normalizeRestoredRoute('')).toBe('/home')
  })

  it('uses the hybrid home as the default and fallback route', () => {
    const router = readSource('src/renderer/router.ts')
    const constants = readSource('src/common/constants.ts')

    expect(router).toContain("path: '/home'")
    expect(router).toContain("path: '/local'")
    expect(router).toContain("path: '/source-center'")
    expect(router).toContain("redirect: '/home'")
    expect(router).not.toContain("path: '/membership'")
    expect(constants).toContain("url: '/home'")
  })

  it('keeps seven stable navigation destinations in the product order', () => {
    const nav = readSource('src/renderer/components/layout/Aside/NavBar.vue')
    const destinations = [
      '/home',
      '/search',
      '/local',
      '/list',
      '/source-center',
      '/download',
      '/setting',
    ]

    let previousIndex = -1
    for (const destination of destinations) {
      const currentIndex = nav.indexOf(`to: '${destination}'`)
      expect(currentIndex).toBeGreaterThan(previousIndex)
      previousIndex = currentIndex
    }
    expect(nav).not.toContain('.filter(m => m.enable)')
    expect(nav).toContain('footerMenus')
  })

  it('gives every navigation item a stable accessible hit target', () => {
    const navItem = readSource('src/renderer/components/layout/Aside/NavItem.vue')

    expect(navItem).toContain(':aria-label="label"')
    expect(navItem).toContain(':title="label"')
    expect(navItem).toContain('height: 44px')
    expect(navItem).toContain('width: 20px')
    expect(navItem).toContain('flex-direction: column')
    expect(navItem).toContain('text-align: center')
    expect(navItem).toContain(':focus-visible')
  })

  it('uses one clearable four-second first-run notice timer', () => {
    const pact = readSource('src/renderer/components/layout/PactModal.vue')

    expect(pact).toContain('time: 4')
    expect(pact).toContain('4000')
    expect(pact).toContain('timerId')
    expect(pact).toContain('clearInterval')
    expect(pact).toContain('beforeUnmount')
    expect(pact).toContain('role="dialog"')
    expect(pact).toContain('查看完整许可')
    expect(pact).not.toContain('查看上游项目')
    expect(pact).toContain('同意并继续')
    expect(pact).toContain('max-width="560px"')
    expect(pact).not.toMatch(/login|membership|trial/i)
  })

  it('keeps downloads discoverable and explains the disabled state', () => {
    const download = readSource('src/renderer/views/Download/index.vue')
    const home = readSource('src/renderer/views/Home/index.vue')

    expect(download).toContain('v-if="!downloadEnabled"')
    expect(download).toContain("path: '/setting'")
    expect(download).toContain("'download.enable'")
    expect(download).toContain('color: var(--color-primary-dark-1000)')
    expect(home).toContain('color: var(--color-primary-dark-1000)')
  })

  it('records when a new user accepts the notice', () => {
    const settingStore = readSource('src/renderer/store/setting.ts')
    const defaults = readSource('src/common/defaultSetting.ts')

    expect(settingStore).toContain("'common.pactAcceptedAt': Date.now()")
    expect(defaults).toContain("'common.pactAcceptedAt': 0")
  })
})
