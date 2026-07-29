import { describe, expect, it } from 'vitest'

import { resolveMotionLevel } from '@renderer/services/stage/motionCapability'

describe('stage motion capability', () => {
  it('uses performance when reduced motion is enabled', () => {
    expect(resolveMotionLevel({
      preference: 'auto',
      reducedMotion: true,
      cores: 16,
      memoryGb: 16,
    })).toBe('performance')
  })

  it('uses balanced motion for modest devices in auto mode', () => {
    expect(resolveMotionLevel({
      preference: 'auto',
      reducedMotion: false,
      cores: 4,
      memoryGb: 4,
    })).toBe('balanced')
  })

  it('uses enhanced motion for capable devices in auto mode', () => {
    expect(resolveMotionLevel({
      preference: 'auto',
      reducedMotion: false,
      cores: 8,
      memoryGb: 8,
    })).toBe('enhanced')
  })

  it('honors an explicit user preference', () => {
    expect(resolveMotionLevel({
      preference: 'enhanced',
      reducedMotion: false,
      cores: 2,
      memoryGb: 2,
    })).toBe('enhanced')
  })

  it('lets reduced motion override an explicit user preference', () => {
    expect(resolveMotionLevel({
      preference: 'enhanced',
      reducedMotion: true,
      cores: 16,
      memoryGb: 16,
    })).toBe('performance')
  })
})
