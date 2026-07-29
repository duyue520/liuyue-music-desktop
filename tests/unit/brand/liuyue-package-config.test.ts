import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('Liuyue package configuration', () => {
  it('uses the owned repository only through Liuyue publish variables', () => {
    const source = readFileSync(resolve(process.cwd(), 'build-config/build-pack.js'), 'utf8')
    expect(source).toContain('LIUYUE_GITHUB_OWNER')
    expect(source).toContain('LIUYUE_GITHUB_REPO')
    expect(source).toContain('duyue520')
    expect(source).toContain('liuyue-music-desktop')
    expect(source).not.toContain('LIUPAI_GITHUB_OWNER')
  })
})
