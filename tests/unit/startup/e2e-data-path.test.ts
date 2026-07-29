import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  getRuntimeEnvironment,
  resolveE2EDataPath,
} from '@main/utils/e2eDataPath'

const temporaryRoot = resolve('C:/Users/test/AppData/Local/Temp')

describe('E2E user data isolation', () => {
  it('reads environment values from the live Node process', () => {
    const previousValue = process.env.LIUYUE_E2E
    process.env.LIUYUE_E2E = 'runtime-check'

    try {
      expect(getRuntimeEnvironment().LIUYUE_E2E).toBe('runtime-check')
    } finally {
      if (previousValue == null) delete process.env.LIUYUE_E2E
      else process.env.LIUYUE_E2E = previousValue
    }
  })

  it('requires both the environment marker and explicit launch argument', () => {
    const target = resolve(temporaryRoot, 'liuyue-e2e/session-a')

    expect(resolveE2EDataPath({
      environment: {
        LIUYUE_E2E: '1',
        LIUYUE_E2E_DATA_PATH: target,
      },
      argv: ['Liuyue.exe'],
      temporaryRoot,
    })).toBeNull()

    expect(resolveE2EDataPath({
      environment: {
        LIUYUE_E2E: '1',
        LIUYUE_E2E_DATA_PATH: target,
      },
      argv: ['Liuyue.exe', '--liuyue-e2e'],
      temporaryRoot,
    })).toBe(target)
  })

  it('rejects relative paths and paths outside the operating system temp directory', () => {
    expect(() => resolveE2EDataPath({
      environment: {
        LIUYUE_E2E: '1',
        LIUYUE_E2E_DATA_PATH: 'relative/session',
      },
      argv: ['Liuyue.exe', '--liuyue-e2e'],
      temporaryRoot,
    })).toThrow('absolute')

    expect(() => resolveE2EDataPath({
      environment: {
        LIUYUE_E2E: '1',
        LIUYUE_E2E_DATA_PATH: resolve('D:/persistent/liuyue-e2e'),
      },
      argv: ['Liuyue.exe', '--liuyue-e2e'],
      temporaryRoot,
    })).toThrow('temporary directory')
  })
})
