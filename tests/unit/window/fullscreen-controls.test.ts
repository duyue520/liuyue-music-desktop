import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('main window fullscreen controls', () => {
  it('uses one helper for toolbar, sidebar, and keyboard controls', () => {
    const helper = readSource('src/renderer/utils/fullscreen.ts')
    expect(helper).toContain("from '@renderer/utils/ipc'")
    expect(helper).toContain('setFullScreen')
    expect(readSource('src/renderer/components/layout/Toolbar/ControlBtns.vue')).toContain("@renderer/utils/fullscreen")
    expect(readSource('src/renderer/components/layout/Aside/ControlBtns.vue')).toContain("@renderer/utils/fullscreen")
    expect(readSource('src/renderer/core/useApp/useEventListener.ts')).toContain("@renderer/utils/fullscreen")
  })

  it('keeps F11 and Escape on the existing IPC path', () => {
    const events = readSource('src/renderer/core/useApp/useEventListener.ts')
    expect(events).toContain("'key_f11_down'")
    expect(events).toContain("key != 'escape'")
    expect(events).toContain('setMainWindowFullscreen(false)')
  })
})
