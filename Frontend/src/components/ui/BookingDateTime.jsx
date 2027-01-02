import { formatTravelRange } from '../../utils/format'

export default function BookingDateTime({
  date,
  endDate,
  time,
  className = '',
  showDate = true,
}) {
  const dateLabel = formatTravelRange(date, endDate)
  const timeLabel = String(time || '').trim()
  const hasDate = Boolean(showDate && (date || endDate))
  const empty = !hasDate && !timeLabel

  if (empty) {
    return <span className={`text-text-secondary ${className}`}>—</span>
  }

  return (
    <span
      className={`inline-flex max-w-full flex-col gap-0.5 rounded-md bg-warning-bg px-1.5 py-1 ring-1 ring-inset ring-warning/35 ${className}`}
      title={[hasDate ? dateLabel : '', timeLabel].filter(Boolean).join(' · ')}
    >
      {hasDate ? (
        <span className="text-[11px] font-bold leading-tight text-text tabular-nums">
          {dateLabel}
        </span>
      ) : null}
      {timeLabel ? (
        <span className="text-[11px] font-bold leading-tight text-warning">{timeLabel}</span>
      ) : null}
    </span>
  )
}
