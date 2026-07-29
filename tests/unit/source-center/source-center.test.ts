import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const sourceCenter = readFileSync(
  resolve(process.cwd(), 'src/renderer/views/SourceCenter/index.vue'),
  'utf8',
)

describe('Liuyue source center', () => {
  it('makes local-library scanning the primary, keyboard-accessible action', () => {
    expect(sourceCenter).toContain('to="/local"')
    expect(sourceCenter).toContain('扫描本地音乐')
    expect(sourceCenter).toContain('aria-label="前往本地音乐扫描"')
    expect(sourceCenter).toContain(':focus-visible')
  })

  it('keeps external extensions explicitly disabled and safety-first', () => {
    expect(sourceCenter).toContain('未来扩展')
    expect(sourceCenter).toContain('disabled')
    expect(sourceCenter).toContain('不会执行第三方脚本')
    expect(sourceCenter).toContain('不会连接音乐平台')
    expect(sourceCenter).toContain('请仅导入你拥有权利使用的内容')
  })

  it('does not import scripts, make network requests, or advertise restriction bypasses', () => {
    expect(sourceCenter).not.toMatch(/<script[^>]+src=/i)
    expect(sourceCenter).not.toMatch(/\b(fetch|axios|XMLHttpRequest|WebSocket)\b/)
    expect(sourceCenter).toContain('不会提供任何绕过限制的功能')
    expect(sourceCenter).not.toMatch(/破解|解锁|VIP|SVIP|会员限制|第三方音源/)
  })
})
