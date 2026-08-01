import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('theme playback stage contract', () => {
  it('uses the existing theme variables without remote rendering dependencies', () => {
    const stage = readSource('src/renderer/components/layout/PlayDetail/ThemeStage.vue')

    expect(stage).toContain('var(--background-image)')
    expect(stage).toContain('var(--color-app-background)')
    expect(stage).toContain('var(--color-primary)')
    expect(stage).toContain('data-motion-level')
    expect(stage).toContain('requestAnimationFrame')
    expect(stage).toContain('cancelAnimationFrame')
    expect(stage).toContain("Reflect.get(navigator, 'deviceMemory')")
    expect(stage).toContain("typeof deviceMemory == 'number' ? deviceMemory : 4")
    expect(stage).not.toContain('navigator.deviceMemory')
    expect(stage).not.toMatch(/fetch\(|WebSocket|three/i)
  })

  it('mounts the stage behind the existing player content', () => {
    const playerDetail = readSource('src/renderer/components/layout/PlayDetail/index.vue')

    expect(playerDetail).toContain('ThemeStage(:visible="visibled")')
    expect(playerDetail.indexOf('ThemeStage(:visible="visibled")')).toBeGreaterThan(playerDetail.indexOf('div(:class="$style.bg")'))
    expect(playerDetail.indexOf('ThemeStage(:visible="visibled")')).toBeLessThan(playerDetail.indexOf('ControlBtnsLeftHeader'))
  })
})
