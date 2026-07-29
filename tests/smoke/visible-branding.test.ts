import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('visible product branding', () => {
  it('uses the Liupai name in both window chrome positions', () => {
    const aside = readSource('src/renderer/components/layout/Aside/index.vue')
    const toolbar = readSource('src/renderer/components/layout/Toolbar/index.vue')

    expect(aside).toContain('流拍')
    expect(toolbar).toContain('流拍')
    expect(toolbar).toContain("$t('search__welcome')")
    expect(`${aside}\n${toolbar}`).not.toContain('L X')
  })

  it('does not present the upstream maintainer as the Liupai operator', () => {
    const packageInfo = JSON.parse(readSource('package.json'))

    expect(packageInfo.version).toBe('0.1.0')
    expect(packageInfo.author.name).toBe('流拍软件运营者')
    expect(packageInfo.homepage).toBeUndefined()
    expect(packageInfo.bugs).toBeUndefined()
  })

  it('uses the Liupai mark for empty player artwork', () => {
    const playerLayouts = [
      'src/renderer/components/layout/PlayBar/MiniWidthProgress.vue',
      'src/renderer/components/layout/PlayBar/MiddleWidthProgress.vue',
      'src/renderer/components/layout/PlayBar/FullWidthProgress.vue',
    ].map(readSource).join('\n')

    expect(playerLayouts).not.toContain('L<span>X</span>')
    expect(playerLayouts.match(/#icon-liupai-membership/g)).toHaveLength(3)
  })
})
