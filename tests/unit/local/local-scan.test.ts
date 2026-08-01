import { describe, expect, it } from 'vitest'

import {
  collectAudioPaths,
  collectAudioPathsAsync,
  dedupeByCanonicalPath,
  mergeScanResult,
  supportedAudioExtensions,
} from '@renderer/services/localLibrary/scan'

describe('local library scan helpers', () => {
  it('collects only supported audio paths without case sensitivity', () => {
    const result = collectAudioPaths([
      'D:\\Music\\Morning.MP3',
      'D:\\Music\\Live.FLAC',
      'D:\\Music\\cover.jpg',
      'D:\\Music\\voice.OpUs',
    ], supportedAudioExtensions)

    expect(result.paths).toEqual([
      'D:\\Music\\Morning.MP3',
      'D:\\Music\\Live.FLAC',
      'D:\\Music\\voice.OpUs',
    ])
    expect(result.failures).toEqual([])
  })

  it('reports a directory failure without failing the rest of the scan', () => {
    const result = collectAudioPaths([
      { path: 'D:\\Music\\Unreadable', error: new Error('Access denied') },
      'D:\\Music\\Available\\song.m4a',
    ], supportedAudioExtensions)

    expect(result.paths).toEqual(['D:\\Music\\Available\\song.m4a'])
    expect(result.failures).toEqual([{ path: 'D:\\Music\\Unreadable', reason: 'Access denied' }])
  })

  it('stops before later batches when its cancellation signal is aborted', () => {
    const controller = new AbortController()
    const result = collectAudioPaths([
      'D:\\Music\\one.mp3',
      'D:\\Music\\two.flac',
      'D:\\Music\\three.ogg',
    ], supportedAudioExtensions, {
      batchSize: 1,
      signal: controller.signal,
      onBatch: () => { controller.abort() },
    })

    expect(result.cancelled).toBe(true)
    expect(result.paths).toEqual(['D:\\Music\\one.mp3'])
  })

  it('yields between batches so an event-loop cancellation can stop the scan', async() => {
    const controller = new AbortController()
    const scan = collectAudioPathsAsync([
      'D:\\Music\\one.mp3',
      'D:\\Music\\two.flac',
      'D:\\Music\\three.ogg',
      'D:\\Music\\four.m4a',
    ], supportedAudioExtensions, {
      batchSize: 1,
      signal: controller.signal,
    })

    setTimeout(() => { controller.abort() }, 0)

    const result = await scan

    expect(result.cancelled).toBe(true)
    expect(result.paths.length).toBeLessThan(4)
  })

  it('deduplicates normalized paths while retaining duplicate markers', () => {
    const result = dedupeByCanonicalPath([
      'D:\\Music\\Album\\Song.MP3',
      'd:/music/album/song.mp3',
      'D:/Music/Album/../Album/Other.flac',
    ])

    expect(result.paths).toEqual([
      'D:\\Music\\Album\\Song.MP3',
      'D:/Music/Album/../Album/Other.flac',
    ])
    expect(result.duplicates).toEqual(['d:/music/album/song.mp3'])
  })

  it('merges a scan with existing library paths without deleting duplicate evidence', () => {
    const existing = collectAudioPaths(['D:\\Music\\Known.mp3'], supportedAudioExtensions)
    const scanned = collectAudioPaths([
      'd:/music/known.mp3',
      'D:\\Music\\New.aac',
      { path: 'D:\\Music\\Unreadable', error: 'Permission denied' },
    ], supportedAudioExtensions)

    expect(mergeScanResult(existing, scanned)).toEqual({
      paths: ['D:\\Music\\Known.mp3', 'D:\\Music\\New.aac'],
      duplicates: ['d:/music/known.mp3'],
      failures: [{ path: 'D:\\Music\\Unreadable', reason: 'Permission denied' }],
      cancelled: false,
    })
  })
})
