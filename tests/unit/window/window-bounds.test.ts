import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  MIN_WINDOW_HEIGHT,
  MIN_WINDOW_WIDTH,
  normalizeWindowBounds,
  parseWindowBounds,
  serializeWindowBounds,
  type DisplayWorkArea,
} from '@main/modules/winMain/windowBounds'

const primary: DisplayWorkArea = {
  workArea: { x: 0, y: 0, width: 1920, height: 1040 },
  scaleFactor: 1,
}

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('normalizeWindowBounds', () => {
  it('keeps valid bounds on the current display', () => {
    const saved = { x: 120, y: 80, width: 1180, height: 760 }

    expect(normalizeWindowBounds(saved, [primary])).toEqual(saved)
  })

  it('keeps valid negative coordinates on a left-side display', () => {
    const leftDisplay: DisplayWorkArea = {
      workArea: { x: -1600, y: 0, width: 1600, height: 900 },
      scaleFactor: 1,
    }
    const saved = { x: -1480, y: 60, width: 1100, height: 700 }

    expect(normalizeWindowBounds(saved, [primary, leftDisplay])).toEqual(saved)
  })

  it('recenters a window whose display was disconnected', () => {
    const normalized = normalizeWindowBounds(
      { x: 5000, y: 120, width: 1200, height: 760 },
      [primary],
    )

    expect(normalized).toEqual({ x: 360, y: 140, width: 1200, height: 760 })
  })

  it('constrains stale DPI-scaled sizes to the selected work area', () => {
    const compactDisplay: DisplayWorkArea = {
      workArea: { x: 0, y: 0, width: 1366, height: 728 },
      scaleFactor: 1.25,
    }
    const normalized = normalizeWindowBounds(
      { x: -400, y: -300, width: 2600, height: 1800 },
      [compactDisplay],
    )

    expect(normalized).toEqual({ x: 0, y: 0, width: 1366, height: 728 })
  })

  it('repairs invalid dimensions with ergonomic minimums', () => {
    const normalized = normalizeWindowBounds(
      { x: Number.NaN, y: Number.NaN, width: 10, height: 20 },
      [primary],
    )

    expect(normalized.width).toBeGreaterThanOrEqual(MIN_WINDOW_WIDTH)
    expect(normalized.height).toBeGreaterThanOrEqual(MIN_WINDOW_HEIGHT)
    expect(normalized.x).toBeGreaterThanOrEqual(primary.workArea.x)
    expect(normalized.y).toBeGreaterThanOrEqual(primary.workArea.y)
  })

  it('round-trips persisted bounds and rejects malformed values', () => {
    const bounds = { x: -120, y: 40, width: 1100, height: 700 }

    expect(parseWindowBounds(serializeWindowBounds(bounds))).toEqual(bounds)
    expect(parseWindowBounds('not-json')).toBeNull()
    expect(parseWindowBounds('{"x":0,"y":0,"width":"wide","height":700}')).toBeNull()
  })

  it('wires resizable window state to persistent settings', () => {
    const mainWindow = readSource('src/main/modules/winMain/main.ts')
    const defaults = readSource('src/common/defaultSetting.ts')

    expect(mainWindow).toContain('screen.getAllDisplays()')
    expect(mainWindow).toContain('resizable: true')
    expect(mainWindow).toContain('maximizable: true')
    expect(mainWindow).toContain('minWidth: MIN_WINDOW_WIDTH')
    expect(mainWindow).toContain("'common.windowBounds'")
    expect(mainWindow).toContain("browserWindow.on('resize'")
    expect(mainWindow).toContain("browserWindow.on('move'")
    expect(defaults).toContain("'common.windowBounds': null")
    expect(defaults).toContain("'common.windowMaximized': false")
  })
})
