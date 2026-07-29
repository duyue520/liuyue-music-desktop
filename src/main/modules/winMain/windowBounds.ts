export const MIN_WINDOW_WIDTH = 760
export const MIN_WINDOW_HEIGHT = 520

export interface WindowBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface DisplayWorkArea {
  workArea: WindowBounds
  scaleFactor?: number
}

const DEFAULT_WINDOW_WIDTH = 1114
const DEFAULT_WINDOW_HEIGHT = 718

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max)
}

const getIntersectionArea = (bounds: WindowBounds, workArea: WindowBounds) => {
  const width = Math.max(0, Math.min(bounds.x + bounds.width, workArea.x + workArea.width) - Math.max(bounds.x, workArea.x))
  const height = Math.max(0, Math.min(bounds.y + bounds.height, workArea.y + workArea.height) - Math.max(bounds.y, workArea.y))
  return width * height
}

const getFiniteValue = (value: number, fallback: number) => {
  return Number.isFinite(value) ? Math.round(value) : fallback
}

const isWindowBounds = (value: unknown): value is WindowBounds => {
  if (value == null || typeof value != 'object') return false
  const bounds = value as Partial<WindowBounds>
  return Number.isFinite(bounds.x) &&
    Number.isFinite(bounds.y) &&
    Number.isFinite(bounds.width) &&
    Number.isFinite(bounds.height)
}

export const serializeWindowBounds = (bounds: WindowBounds): string => {
  return JSON.stringify({
    x: Math.round(bounds.x),
    y: Math.round(bounds.y),
    width: Math.round(bounds.width),
    height: Math.round(bounds.height),
  })
}

export const parseWindowBounds = (value: string | null): WindowBounds | null => {
  if (!value) return null
  try {
    const bounds: unknown = JSON.parse(value)
    return isWindowBounds(bounds) ? bounds : null
  } catch {
    return null
  }
}

export const normalizeWindowBounds = (
  saved: WindowBounds,
  displays: DisplayWorkArea[],
): WindowBounds => {
  const hasValidPosition = Number.isFinite(saved?.x) && Number.isFinite(saved?.y)
  const width = Math.max(MIN_WINDOW_WIDTH, getFiniteValue(saved?.width, DEFAULT_WINDOW_WIDTH))
  const height = Math.max(MIN_WINDOW_HEIGHT, getFiniteValue(saved?.height, DEFAULT_WINDOW_HEIGHT))
  const candidate = {
    x: getFiniteValue(saved?.x, 0),
    y: getFiniteValue(saved?.y, 0),
    width,
    height,
  }

  if (!displays.length) return candidate

  let targetDisplay = displays[0]
  let bestIntersection = 0
  if (hasValidPosition) {
    for (const display of displays) {
      const intersection = getIntersectionArea(candidate, display.workArea)
      if (intersection <= bestIntersection) continue
      bestIntersection = intersection
      targetDisplay = display
    }
  }

  const workArea = targetDisplay.workArea
  const normalizedWidth = Math.min(candidate.width, workArea.width)
  const normalizedHeight = Math.min(candidate.height, workArea.height)

  if (bestIntersection == 0) {
    return {
      x: Math.round(workArea.x + (workArea.width - normalizedWidth) / 2),
      y: Math.round(workArea.y + (workArea.height - normalizedHeight) / 2),
      width: normalizedWidth,
      height: normalizedHeight,
    }
  }

  return {
    x: clamp(candidate.x, workArea.x, workArea.x + workArea.width - normalizedWidth),
    y: clamp(candidate.y, workArea.y, workArea.y + workArea.height - normalizedHeight),
    width: normalizedWidth,
    height: normalizedHeight,
  }
}
