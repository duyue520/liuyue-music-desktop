import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const themes = JSON.parse(fs.readFileSync(path.join(projectRoot, 'src/common/theme/index.json'), 'utf8'))
const defaultSetting = fs.readFileSync(path.join(projectRoot, 'src/common/defaultSetting.ts'), 'utf8')

const legacyThemeIds = [
  'green',
  'blue',
  'blue_plus',
  'orange',
  'red',
  'pink',
  'purple',
  'grey',
  'ming',
  'blue2',
  'black',
  'mid_autumn',
  'naruto',
  'china_ink',
  'happy_new_year',
]

const liupaiThemes = [
  ['liupai_star_meeting', 'liupai_star_meeting.webp'],
  ['liupai_rain_clear', 'liupai_rain_clear.webp'],
  ['liupai_ink_realm', 'liupai_ink_realm.webp'],
  ['liupai_flame_night', 'liupai_flame_night.webp'],
]

test('preserves every legacy theme id', () => {
  const ids = new Set(themes.map(theme => theme.id))
  for (const id of legacyThemeIds) assert.ok(ids.has(id), `missing legacy theme: ${id}`)
})

test('registers every original liupai theme and its background asset', () => {
  const themesById = new Map(themes.map(theme => [theme.id, theme]))

  for (const [id, fileName] of liupaiThemes) {
    const theme = themesById.get(id)
    assert.ok(theme, `missing liupai theme: ${id}`)
    assert.match(theme.config.extInfo['--background-image'], new RegExp(fileName.replace('.', '\\.')))
    assert.ok(
      fs.existsSync(path.join(projectRoot, 'src/common/theme/images', fileName)),
      `missing background asset: ${fileName}`,
    )
  }
})

test('uses original liupai themes for new installations', () => {
  assert.match(defaultSetting, /'theme\.id': 'liupai_star_meeting'/)
  assert.match(defaultSetting, /'theme\.lightId': 'liupai_rain_clear'/)
  assert.match(defaultSetting, /'theme\.darkId': 'liupai_star_meeting'/)
})
