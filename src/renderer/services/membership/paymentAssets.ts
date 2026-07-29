import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { PaymentChannel } from './types'

export const getPaymentResourcesRoot = (): string => {
  return process.env.NODE_ENV === 'production'
    ? process.resourcesPath
    : join(process.cwd(), 'resources')
}

export const getPaymentAssetUrl = (
  channel: PaymentChannel,
  resourcesRoot = getPaymentResourcesRoot(),
  fileExists: (path: string) => boolean = existsSync,
): string | null => {
  const assetPath = join(resourcesRoot, 'payment', `${channel}.png`)
  return fileExists(assetPath) ? pathToFileURL(assetPath).href : null
}
