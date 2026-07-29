import { BRAND } from '@common/brand'
import { httpGet } from './request'

const request = async(url, retryNum = 0) => {
  return new Promise((resolve, reject) => {
    httpGet(url, {
      timeout: 10000,
    }, (err, resp, body) => {
      if (err || resp.statusCode != 200) {
        ++retryNum >= 3
          ? reject(err || new Error(resp.statusMessage || resp.statusCode))
          : request(url, retryNum).then(resolve).catch(reject)
      } else resolve(body)
    })
  })
}

export const getVersionInfo = async() => {
  if (!BRAND.update.enabled || !BRAND.update.versionUrl) {
    throw new Error('Liuyue update service is not configured')
  }

  return request(BRAND.update.versionUrl).then(info => {
    if (info.version == null) throw new Error('Invalid version information')
    return info
  })
}
