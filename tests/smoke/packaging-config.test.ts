import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const buildConfig = readFileSync(
  resolve(process.cwd(), 'build-config/build-pack.js'),
  'utf8',
)

describe('desktop packaging configuration', () => {
  it('uses the prepared SQLite binary without forcing optional WebSocket accelerators', () => {
    expect(buildConfig).toContain('npmRebuild: false')
    expect(buildConfig).toContain("'node_modules/better-sqlite3/build/Release/better_sqlite3.node'")
    expect(buildConfig).not.toContain("'node_modules/bufferutil'")
    expect(buildConfig).not.toContain("'node_modules/utf-8-validate'")
  })

  it('does not publish upstream maintainer metadata as Liupai metadata', () => {
    expect(buildConfig).not.toMatch(/maintainer:\s*['"]lyswhut/i)
  })
})
