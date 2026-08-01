export const DEFAULT_APP_ROUTE = '/home'

const RESTORABLE_ROUTES = new Set([
  DEFAULT_APP_ROUTE,
  '/search',
  '/local',
  '/songList/list',
  '/songList/detail',
  '/leaderboard',
  '/list',
  '/source-center',
  '/download',
  '/setting',
])

export const normalizeRestoredRoute = (path: string): string => {
  if (typeof path != 'string') return DEFAULT_APP_ROUTE
  const normalizedPath = path.trim().split(/[?#]/u, 1)[0]
  return RESTORABLE_ROUTES.has(normalizedPath) ? normalizedPath : DEFAULT_APP_ROUTE
}
