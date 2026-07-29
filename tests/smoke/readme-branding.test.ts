import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const readme = () => readFileSync(resolve(root, 'README.md'), 'utf8')

describe('Liuyue README branding', () => {
  it('uses local Liuyue assets and repository links', () => {
    const content = readme()
    expect(content).toContain('./doc/images/liuyue-icon.png')
    expect(content).toContain('./doc/images/liuyue-main.png')
    expect(content).toContain('https://github.com/duyue520/liuyue-music-desktop')
    expect(content).not.toContain('lyswhut/lx-music-desktop/releases')
    expect(content).not.toContain('github.com/lyswhut/lx-music-desktop/blob/master/doc/images')
  })

  it('ships the README assets and retained legal notices', () => {
    for (const file of [
      'doc/images/liuyue-icon.png',
      'doc/images/liuyue-main.png',
      'doc/images/liuyue-membership.png',
      'LICENSE',
      'NOTICE',
      'licenses/OPEN-SOURCE-NOTICES.txt',
      'licenses/LIUYUE-EULA.zh-CN.txt',
    ]) expect(existsSync(resolve(root, file))).toBe(true)
  })
})
