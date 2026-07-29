import { isFullscreen } from '@renderer/store'
import { setFullScreen } from '@renderer/utils/ipc'

export const setMainWindowFullscreen = async(value: boolean): Promise<boolean> => {
  const fullscreen = await setFullScreen(value)
  isFullscreen.value = fullscreen
  return fullscreen
}

export const toggleMainWindowFullscreen = async() => {
  return setMainWindowFullscreen(!isFullscreen.value)
}
