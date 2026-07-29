export type MotionPreference = 'auto' | 'performance' | 'balanced' | 'enhanced'
export type MotionLevel = Exclude<MotionPreference, 'auto'>

export interface MotionCapabilityInput {
  preference: MotionPreference
  reducedMotion: boolean
  cores: number
  memoryGb: number
}

export const resolveMotionLevel = ({
  preference,
  reducedMotion,
  cores,
  memoryGb,
}: MotionCapabilityInput): MotionLevel => {
  if (reducedMotion) return 'performance'
  if (preference !== 'auto') return preference
  return cores >= 8 && memoryGb >= 8 ? 'enhanced' : 'balanced'
}
