import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const packageInfo = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const buildPack = readFileSync(resolve(root, 'build-config/build-pack.js'), 'utf8')

describe('optional WebSocket accelerators', () => {
  it('does not force optional native modules through Electron rebuild', () => {
    expect(packageInfo.dependencies).not.toHaveProperty('bufferutil')
    expect(packageInfo.dependencies).not.toHaveProperty('utf-8-validate')
    expect(buildPack).not.toContain("'node_modules/bufferutil'")
    expect(buildPack).not.toContain("'node_modules/utf-8-validate'")
  })
})
