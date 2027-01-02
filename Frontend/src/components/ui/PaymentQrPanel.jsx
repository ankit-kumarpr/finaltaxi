import { useEffect, useRef, useState } from 'react'
import { QrCode } from 'lucide-react'
import { getPaymentQrStatus, sendPaymentQr } from '../../api/leads'
import { formatCurrency } from '../../utils/format'

const openShare = (url) => {
  if (!url) return
  window.open(url, '_blank', 'noopener,noreferrer')
}

export default function PaymentQrPanel({
  leadCode,
  amount,
  paidTo = 'COMPANY',
  disabled = false,
  prepare,
  onStatus,
  onPaid,
  addToast,
  createLeadPayment = false,
  allowSendAfterPaid = false,
  helper,
}) {
  const [busy, setBusy] = useState(false)
  const [checking, setChecking] = useState(false)
  const [request, setRequest] = useState(null)
  const paidNotified = useRef(false)
  const lastStatus = useRef('')

  const applyStatus = (data, initial = false) => {
    const next = data?.paymentRequest || null
    const nextStatus = String(next?.status || '').toUpperCase()
    const becamePaid = nextStatus === 'PAID' && lastStatus.current === 'PENDING'
    setRequest(next)
    onStatus?.(next, data?.summary || null)
    if (nextStatus === 'PAID' && !paidNotified.current) {
      paidNotified.current = true
      if (!initial || becamePaid) {
        addToast?.('Payment received', 'success', becamePaid ? undefined : { toast: true })
      }
      if (becamePaid) onPaid?.(next, data?.summary || null)
    }
    if (nextStatus !== 'PAID') paidNotified.current = false
    lastStatus.current = nextStatus
  }

  const refreshStatus = async (code = leadCode, initial = false) => {
    if (!code) return null
    setChecking(true)
    try {
      const json = await getPaymentQrStatus(code)
      applyStatus(json.data, initial)
      return json.data?.paymentRequest || null
    } catch (err) {
      addToast?.(err.message || 'Could not check payment status', 'error')
      return null
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => {
    if (!leadCode) {
      setRequest(null)
      lastStatus.current = ''
      paidNotified.current = false
      return undefined
    }
    lastStatus.current = ''
    paidNotified.current = false
    refreshStatus(leadCode, true)
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadCode])

  useEffect(() => {
    if (!leadCode || request?.status !== 'PENDING') return undefined
    const timer = setInterval(() => {
      getPaymentQrStatus(leadCode)
        .then((json) => applyStatus(json.data))
        .catch(() => {})
    }, 4000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadCode, request?.status])

  const handleSend = async () => {
    if (!(Number(amount) > 0)) {
      addToast?.('Enter payment amount first', 'warning')
      return
    }
    setBusy(true)
    try {
      const code = prepare ? await prepare() : leadCode
      if (!code) throw new Error('Lead is required before sending payment QR')
      const json = await sendPaymentQr(code, {
        amount: Number(amount),
        paidTo,
        ...(createLeadPayment ? { createLeadPayment: true } : {}),
      })
      applyStatus(json.data)
      const channels = json.data?.paymentRequest?.channels || {}
      if (!channels.whatsapp?.queued && channels.whatsapp?.shareUrl) {
        openShare(channels.whatsapp.shareUrl)
      }
      if (!channels.sms?.queued && channels.sms?.shareUrl) {
        openShare(channels.sms.shareUrl)
      }
      const bits = []
      if (channels.email?.sent) bits.push('Email sent')
      else if (channels.email?.reason) bits.push(`Email: ${channels.email.reason}`)
      if (channels.whatsapp?.queued) bits.push('WhatsApp queued')
      else if (channels.whatsapp?.reason) bits.push(`WhatsApp: ${channels.whatsapp.reason}`)
      if (channels.sms?.queued) bits.push('SMS queued')
      else if (channels.sms?.reason) bits.push(`SMS: ${channels.sms.reason}`)
      addToast?.(
        bits.length ? `Payment QR ready · ${bits.join(' · ')}` : 'Payment QR ready',
        channels.email?.sent || channels.whatsapp?.queued || channels.sms?.queued ? 'success' : 'warning'
      )
    } catch (err) {
      addToast?.(err.message || 'Could not send payment QR', 'error')
    } finally {
      setBusy(false)
    }
  }

  const status = String(request?.status || '').toUpperCase()
  const remainingOpen = Number(amount) > 0
  const canSendAgain = allowSendAfterPaid && remainingOpen
  const sendDisabled =
    disabled || busy || !remainingOpen || (status === 'PAID' && !canSendAgain)
  const statusLabel =
    status === 'PAID'
      ? 'Paid'
      : status === 'PENDING'
        ? 'Pending'
        : status === 'EXPIRED'
          ? 'Expired'
          : status === 'CANCELLED'
            ? 'Cancelled'
            : 'Not sent'

  return (
    <div className="rounded-lg border border-border bg-surface-muted p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-medium flex items-center gap-1.5">
          <QrCode size={15} className="text-primary" />
          Customer payment QR
        </p>
        <span
          className={`text-[12px] font-semibold ${
            status === 'PAID'
              ? 'text-emerald-700'
              : status === 'PENDING'
                ? 'text-warning'
                : 'text-text-secondary'
          }`}
        >
          Status: {statusLabel}
          {checking && status === 'PENDING' ? ' · checking…' : ''}
        </span>
      </div>
      <p className="text-[12px] text-text-secondary">
        {helper ||
          'Send QR to the customer by email, WhatsApp, and SMS. Confirm booking after payment status is Paid.'}
      </p>
      {status === 'PAID' ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800">
          Payment received
          {request?.amount ? ` · ${formatCurrency(request.amount)}` : ''}
          {canSendAgain ? ` · remaining ${formatCurrency(amount)}` : ''}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          disabled={sendDisabled}
          onClick={handleSend}
        >
          {busy
            ? 'Sending QR…'
            : status === 'PENDING'
              ? `Resend QR · ${formatCurrency(amount)}`
              : status === 'PAID' && canSendAgain
                ? `Send remaining QR · ${formatCurrency(amount)}`
                : `Send payment QR · ${formatCurrency(amount)}`}
        </button>
        {leadCode ? (
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy || checking}
            onClick={() => refreshStatus(leadCode)}
          >
            {checking ? 'Checking…' : 'Check payment status'}
          </button>
        ) : null}
      </div>
      {request?.qrDataUrl ? (
        <div className="flex flex-wrap items-start gap-3">
          <img
            src={request.qrDataUrl}
            alt="Payment QR"
            className="h-36 w-36 rounded-md border border-border bg-white p-1"
          />
          <div className="text-[12px] text-text-secondary space-y-1 min-w-0">
            <p>
              Amount{' '}
              <span className="font-semibold text-text">{formatCurrency(request.amount)}</span>
            </p>
            {request.shortUrl ? (
              <p className="break-all">
                Pay link:{' '}
                <a
                  className="text-primary underline"
                  href={request.shortUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {request.shortUrl}
                </a>
              </p>
            ) : null}
            {request.channels?.email?.sent ? <p>Email sent to customer.</p> : null}
            {request.channels?.email?.reason ? (
              <p>Email: {request.channels.email.reason}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
