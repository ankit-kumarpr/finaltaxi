import { useState } from 'react'
import { MapPin } from 'lucide-react'
import Modal from './Modal'

function locationText(value) {
  const text = String(value || '').trim()
  return text || '—'
}

export default function TableLocations({
  pickup,
  drop,
  layout = 'stack',
  className = '',
  pickupClassName = '',
  dropClassName = '',
}) {
  const [open, setOpen] = useState(false)
  const pickupText = locationText(pickup)
  const dropText = locationText(drop)

  const openPopup = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setOpen(true)
  }

  const triggerClass = [
    'block w-full min-w-0 max-w-full text-left cursor-pointer rounded-sm bg-transparent p-0 border-0',
    'hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  let trigger
  if (layout === 'pickup') {
    trigger = (
      <button
        type="button"
        className={`${triggerClass} truncate`}
        onClick={openPopup}
        title="View pickup and drop location"
      >
        {pickupText}
      </button>
    )
  } else if (layout === 'drop') {
    trigger = (
      <button
        type="button"
        className={`${triggerClass} truncate`}
        onClick={openPopup}
        title="View pickup and drop location"
      >
        {dropText}
      </button>
    )
  } else if (layout === 'combined') {
    trigger = (
      <button
        type="button"
        className={`${triggerClass} truncate`}
        onClick={openPopup}
        title="View pickup and drop location"
      >
        {pickupText} → {dropText}
      </button>
    )
  } else {
    trigger = (
      <button
        type="button"
        className={triggerClass}
        onClick={openPopup}
        title="View pickup and drop location"
      >
        <span className={`block truncate ${pickupClassName}`.trim()}>{pickupText}</span>
        <span className={`block truncate text-text-secondary ${dropClassName}`.trim()}>
          → {dropText}
        </span>
      </button>
    )
  }

  return (
    <>
      {trigger}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Pickup & Drop Location"
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-surface-muted/40 px-4 py-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
              <MapPin size={13} className="text-primary" />
              Pickup Location
            </p>
            <p className="text-[14px] leading-relaxed text-text whitespace-pre-wrap break-words">
              {pickupText}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface-muted/40 px-4 py-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
              <MapPin size={13} className="text-primary" />
              Drop Location
            </p>
            <p className="text-[14px] leading-relaxed text-text whitespace-pre-wrap break-words">
              {dropText}
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
