export type SafeModeReason = 'migration-recovered' | 'startup-data-error'

let safeModeReason: SafeModeReason | null = null

export const setSafeModeReason = (reason: SafeModeReason) => {
  safeModeReason = reason
}

export const getSafeModeReason = () => safeModeReason

export const clearSafeMode = () => {
  safeModeReason = null
}
