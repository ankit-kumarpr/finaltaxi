import { EXCLUSIVE, INCLUSIVE, resolveInclusion } from '../../utils/chargeInclusion'

export default function ChargeInclusionField({
  label,
  inclusion,
  amount,
  onChange,
  disabled = false,
  error,
  helper,
  compact = false,
}) {
  const mode = resolveInclusion(inclusion, amount)
  const inclusive = mode === INCLUSIVE

  const setMode = (next) => {
    const resolved = next === EXCLUSIVE ? EXCLUSIVE : INCLUSIVE
    onChange?.({
      inclusion: resolved,
      amount: resolved === INCLUSIVE ? '' : amount,
    })
  }

  if (compact) {
    return (
      <label className="min-w-0 flex flex-col gap-0.5">
        <span className="text-[10px] font-medium uppercase tracking-wide text-text-secondary">
          {label}
        </span>
        <select
          className="w-full rounded-md border border-border bg-white px-2 py-1.5 text-[12px] outline-none focus:border-primary"
          value={mode}
          disabled={disabled}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value={INCLUSIVE}>Inclusive</option>
          <option value={EXCLUSIVE}>Exclusive</option>
        </select>
        <input
          type="number"
          min="0"
          step="0.01"
          className={`w-full rounded-md border border-border px-2 py-1.5 text-[12px] tabular-nums outline-none focus:border-primary ${
            inclusive || disabled ? 'bg-surface-muted text-text' : 'bg-white'
          }`}
          value={inclusive ? '' : amount}
          disabled={disabled || inclusive}
          placeholder={inclusive ? 'Included' : '0'}
          onChange={(e) => onChange?.({ inclusion: EXCLUSIVE, amount: e.target.value })}
        />
      </label>
    )
  }

  return (
    <div>
      {label ? <label className="form-label">{label}</label> : null}
      <div className="grid grid-cols-2 gap-2">
        <select
          className="form-input"
          value={mode}
          disabled={disabled}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value={INCLUSIVE}>Inclusive</option>
          <option value={EXCLUSIVE}>Exclusive</option>
        </select>
        <input
          type="number"
          min="0"
          step="0.01"
          className="form-input"
          value={inclusive ? '' : amount}
          disabled={disabled || inclusive}
          placeholder={inclusive ? 'Included in fare' : '0'}
          onChange={(e) => onChange?.({ inclusion: EXCLUSIVE, amount: e.target.value })}
        />
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      {helper && !error ? <p className="form-helper">{helper}</p> : null}
    </div>
  )
}
