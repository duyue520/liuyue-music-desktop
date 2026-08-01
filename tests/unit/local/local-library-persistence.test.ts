import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import defaultSetting from '@common/defaultSetting'
import migrateSetting, { normalizeLocalLibraryPaths } from '@common/utils/migrateSetting'

const readSource = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('local library path persistence', () => {
  it('keeps a safe empty library path list by default', () => {
    expect(defaultSetting['local.libraryPaths']).toEqual([])
  })

  it('normalizes, deduplicates, and bounds persisted library file paths', () => {
    const paths = normalizeLocalLibraryPaths([
      ' D:\\Music\\Album\\..\\Album\\Song.MP3 ',
      'd:/music/album/song.mp3',
      '',
      42,
      ...Array.from({ length: 5001 }, (_, index) => `D:/Music/Batch/${index}.flac`),
    ])

    expect(paths[0]).toBe('D:/Music/Album/Song.MP3')
    expect(paths).toHaveLength(5000)
    expect(paths).not.toContain('d:/music/album/song.mp3')
  })

  it('hydrates pre-existing settings with a sanitized library path list', () => {
    const migrated = migrateSetting({
      version: '2.2.0',
      'local.libraryPaths': ['D:\\Music\\Song.mp3', 'd:/music/song.mp3'],
    })

    expect(migrated.version).toBe('2.3.0')
    expect(migrated['local.libraryPaths']).toEqual(['D:/Music/Song.mp3'])
  })

  it('hydrates the local page from saved paths and persists completed scans', () => {
    const source = readSource('src/renderer/views/Local/index.vue')

    expect(source).toContain("paths: normalizeLocalLibraryPaths(appSetting['local.libraryPaths'])")
    expect(source).toContain("'local.libraryPaths': libraryPaths")
    expect(source).toContain('if (!scanned.cancelled) saveScanMetadata')
  })

  it('uses the persisted library path count on the home page', () => {
    const source = readSource('src/renderer/views/Home/index.vue')

    expect(source).toContain("import { appSetting } from '@renderer/store/setting'")
    expect(source).toContain("localTrackCount: appSetting['local.libraryPaths'].length")
    expect(source).not.toContain('localTrackCount: 0')
  })
})
