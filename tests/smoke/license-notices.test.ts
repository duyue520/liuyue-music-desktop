import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = path.resolve(__dirname, '../..')

const read = (filePath: string) => fs.readFileSync(path.join(root, filePath), 'utf8')

describe('liupai legal notices', () => {
  it('keeps the upstream Apache license and attribution', () => {
    expect(read('LICENSE')).toContain('Apache License')
    expect(read('LICENSE')).toContain('Version 2.0')
    expect(read('licenses/OPEN-SOURCE-NOTICES.txt')).toContain('lyswhut/lx-music-desktop')
  })

  it('ships a separate agreement for liupai additions', () => {
    expect(read('licenses/LIUPAI-EULA.zh-CN.txt')).toContain('流拍软件使用许可协议')
    expect(read('NOTICE')).toContain('流拍桌面客户端')
  })

  it('presents liupai as the product without hiding upstream provenance', () => {
    const about = read('src/renderer/views/Setting/components/SettingAbout.vue')
    const pact = read('src/renderer/components/layout/PactModal.vue')

    expect(about).toContain('关于流拍')
    expect(about).toContain('lyswhut/lx-music-desktop')
    expect(about).not.toContain('strong 落雪无痕')
    expect(pact).toContain('流拍软件使用许可协议')
    expect(pact).not.toContain('本项目完全免费')
  })
})
