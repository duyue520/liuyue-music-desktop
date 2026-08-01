import packageInfo from '../../package.json'

const brand = packageInfo.liuyue

export const BRAND = Object.freeze({
  ...brand,
  update: Object.freeze({ ...brand.update }),
})
