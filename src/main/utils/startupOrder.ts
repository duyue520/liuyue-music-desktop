interface EarlyStartupActions {
  initGlobalData: () => void
  applyElectronEnvParams: () => void
  setUserDataPath: () => void
  initSingleInstanceHandle: () => void
}

export const runEarlyStartup = ({
  initGlobalData,
  applyElectronEnvParams,
  setUserDataPath,
  initSingleInstanceHandle,
}: EarlyStartupActions) => {
  initGlobalData()
  applyElectronEnvParams()
  setUserDataPath()
  initSingleInstanceHandle()
}
