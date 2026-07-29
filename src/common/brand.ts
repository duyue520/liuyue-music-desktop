import packageInfo from '../../package.json'

const brand = packageInfo.liupai

export const BRAND = Object.freeze({
  ...brand,
  pricing: Object.freeze({ ...brand.pricing }),
  update: Object.freeze({ ...brand.update }),
})
