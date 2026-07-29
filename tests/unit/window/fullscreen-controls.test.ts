import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('main window fullscreen controls', () => {
  it('keeps history and complete window controls in the top toolbar', () => {
    const toolbar = readSource('src/renderer/components/layout/Toolbar/index.vue')
    const history = readSource('src/renderer/components/layout/Toolbar/HistoryControls.vue')
    const controls = readSource('src/renderer/components/layout/Toolbar/ControlBtns.vue')
    const asideControls = readSource('src/renderer/components/layout/Aside/ControlBtns.vue')
    const mainEvents = readSource('src/main/modules/winMain/rendererEvent/app.ts')
    const mainWindow = readSource('src/main/modules/winMain/main.ts')
    const ipc = readSource('src/renderer/utils/ipc.ts')

    expect(toolbar).toContain('<HistoryControls')
    expect(history).toContain('router.back()')
    expect(history).toContain('router.forward()')
    expect(history).toContain(':focus-visible')
    expect(controls).not.toContain('v-show="!isFullscreen"')
    expect(controls).toContain('maxWindow')
    expect(controls).toContain("'common.windowMaximized'")
    expect(controls).toContain('fullscreen_exit')
    expect(controls).toContain('name="window-maximize-2"')
    expect(controls).toContain('name="window-restore-2"')
    expect(asideControls).not.toContain('v-show="!isFullscreen"')
    expect(asideControls).toContain('maxWindow')
    expect(asideControls).toContain("'common.windowMaximized'")
    expect(asideControls).toContain('fullscreen_exit')
    expect(mainEvents).toContain('toggleMaximize')
    expect(mainEvents).toContain('mainHandle<undefined, boolean>(WIN_MAIN_RENDERER_EVENT_NAME.max')
    expect(mainEvents).toContain('return toggleMaximize()')
    expect(mainWindow).toContain('export const toggleMaximize')
    expect(mainWindow).toContain('browserWindow.isMaximized()')
    expect(mainWindow).toContain('browserWindow.unmaximize()')
    expect(ipc).toContain('rendererInvoke<boolean>(WIN_MAIN_RENDERER_EVENT_NAME.max)')
    expect(controls).toContain('const isWindowMaximized = ref')
    expect(controls).toContain('await maxWindow()')
  })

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

  it('keeps the window resizable after leaving Linux fullscreen', () => {
    const mainWindow = readSource('src/main/modules/winMain/main.ts')

    expect(mainWindow).toContain('browserWindow.setFullScreen(false)')
    expect(mainWindow).toContain('browserWindow.setResizable(true)')
  })
})
