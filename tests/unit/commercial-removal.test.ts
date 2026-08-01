import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const excluded = [
  resolve(root, '.git'),
  resolve(root, 'node_modules'),
  resolve(root, 'build'),
  resolve(root, 'dist'),
  resolve(root, 'docs', 'superpowers'),
]
const productRoots = [
  'src',
  'resources',
  'build-config',
  'licenses/LIUYUE-EULA.zh-CN.txt',
  'licenses/OPEN-SOURCE-NOTICES.txt',
  'NOTICE',
  'README.md',
  'package.json',
]
const commercialTerms = /membership|trialDays|firstMonth|monthly|轻享会员|卡密|会员到期|微信支付|支付宝支付|体验期/i

const walk = (targetPath: string): string[] => {
  if (excluded.some(item => targetPath.startsWith(item))) return []
  if (!existsSync(targetPath)) return []
  if (!statSync(targetPath).isDirectory()) return [targetPath]
  return readdirSync(targetPath).flatMap(name => walk(resolve(targetPath, name)))
}

describe('free and open-source product boundary', () => {
  it('contains no active commercial prototype', () => {
    const hits = productRoots
      .flatMap(targetPath => walk(resolve(root, targetPath)))
      .filter(targetPath => /\.(?:ts|js|vue|json|md|txt)$/.test(targetPath))
      .filter(targetPath => commercialTerms.test(readFileSync(targetPath, 'utf8')))
      .map(targetPath => targetPath.replace(`${root}\\`, ''))
      .sort()

    expect(hits).toEqual([])
  })
})
