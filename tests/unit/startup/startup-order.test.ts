import { describe, expect, it, vi } from 'vitest'
import { runEarlyStartup } from '@main/utils/startupOrder'

describe('early startup order', () => {
  it('selects the user data directory before acquiring the single-instance lock', () => {
    const calls: string[] = []

    runEarlyStartup({
      initGlobalData: vi.fn(() => calls.push('global')),
      applyElectronEnvParams: vi.fn(() => calls.push('electron-env')),
      setUserDataPath: vi.fn(() => calls.push('user-data')),
      initSingleInstanceHandle: vi.fn(() => calls.push('single-instance')),
    })

    expect(calls).toEqual([
      'global',
      'electron-env',
      'user-data',
      'single-instance',
    ])
  })
})
