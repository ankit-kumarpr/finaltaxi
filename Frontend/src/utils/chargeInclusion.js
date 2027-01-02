export const INCLUSIVE = 'INCLUSIVE'
export const EXCLUSIVE = 'EXCLUSIVE'

export function normalizeInclusion(raw) {
  const value = String(raw || '')
    .trim()
    .toUpperCase()
  if (value === INCLUSIVE || value === EXCLUSIVE) return value
  return ''
}

export function resolveInclusion(mode, amount) {
  const normalized = normalizeInclusion(mode)
  if (normalized) return normalized
  return Number(amount) > 0 ? EXCLUSIVE : INCLUSIVE
}

export function billableCharge(mode, amount) {
  if (resolveInclusion(mode, amount) === INCLUSIVE) return 0
  const n = Number(amount)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0
}

export function chargeDisplay(mode, amount, formatMoney) {
  const inclusion = resolveInclusion(mode, amount)
  if (inclusion === INCLUSIVE) return 'Inclusive'
  const n = Number(amount) || 0
  if (n > 0) return typeof formatMoney === 'function' ? formatMoney(n) : String(n)
  return 'Exclusive'
}

export function parseInvoiceFee(value) {
  const raw = String(value ?? '').trim()
  if (!raw || raw === '—' || raw === '-') {
    return { inclusion: INCLUSIVE, amount: '' }
  }
  const lower = raw.toLowerCase()
  if (lower === 'inclusive') return { inclusion: INCLUSIVE, amount: '' }
  if (lower === 'exclusive') return { inclusion: EXCLUSIVE, amount: '' }
  const n = Number(String(raw).replace(/[^\d.]/g, ''))
  if (Number.isFinite(n) && n > 0) return { inclusion: EXCLUSIVE, amount: String(n) }
  return { inclusion: EXCLUSIVE, amount: '' }
}

export function invoiceFeeValue(mode, amount) {
  const inclusion = resolveInclusion(mode, amount)
  if (inclusion === INCLUSIVE) return 'Inclusive'
  const n = Number(amount)
  if (Number.isFinite(n) && n > 0) return String(n)
  return 'Exclusive'
}

export function chargeFormState(mode, amount) {
  const inclusion = resolveInclusion(mode, amount)
  return {
    inclusion,
    amount: inclusion === INCLUSIVE ? '' : amount == null || amount === '' ? '' : String(amount),
  }
}
