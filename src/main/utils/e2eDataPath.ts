import { isAbsolute, relative, resolve } from 'node:path'

interface ResolveE2EDataPathOptions {
  environment: NodeJS.ProcessEnv
  argv: string[]
  temporaryRoot: string
}

export const getRuntimeEnvironment = (): NodeJS.ProcessEnv =>
  Reflect.get(process, 'env')

export const resolveE2EDataPath = ({
  environment,
  argv,
  temporaryRoot,
}: ResolveE2EDataPathOptions) => {
  if (environment.LIUYUE_E2E !== '1' || !argv.includes('--liuyue-e2e')) return null

  const configuredPath = environment.LIUYUE_E2E_DATA_PATH
  if (!configuredPath || !isAbsolute(configuredPath)) {
    throw new Error('LIUYUE_E2E_DATA_PATH must be an absolute path')
  }

  const absoluteTemporaryRoot = resolve(temporaryRoot)
  const absoluteConfiguredPath = resolve(configuredPath)
  const relativePath = relative(absoluteTemporaryRoot, absoluteConfiguredPath)
  if (!relativePath || relativePath.startsWith('..') || isAbsolute(relativePath)) {
    throw new Error('LIUYUE_E2E_DATA_PATH must be inside the operating system temporary directory')
  }

  return absoluteConfiguredPath
}
