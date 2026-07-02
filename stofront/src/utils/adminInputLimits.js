export function formatPhoneUaMask(digitsRaw) {
  const d = String(digitsRaw).replace(/\D/g, '').slice(0, 10)
  if (!d) return ''
  let s = '+('
  s += d.slice(0, 3)
  if (d.length >= 3) s += ') '
  if (d.length > 3) s += d.slice(3, 6)
  if (d.length > 6) s += '-' + d.slice(6, 8)
  if (d.length > 8) s += '-' + d.slice(8, 10)
  return s
}

export function phoneDigitsFromMasked(value) {
  return String(value).replace(/\D/g, '').slice(0, 10)
}

export function sanitizeVin(input) {
  const u = String(input).toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '')
  return u.slice(0, 17)
}

export function sanitizeLicensePlate(input) {
  return String(input)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10)
}

export function sanitizeYear(input) {
  return String(input).replace(/\D/g, '').slice(0, 4)
}

export function isValidYearDigits(y) {
  if (y.length !== 4) return true
  const n = Number(y)
  return n >= 1900 && n <= 2035
}

export function sanitizeMoneyInput(input) {
  return String(input).replace(/\D/g, '').slice(0, 10)
}
