import { useEffect, useRef, type ReactNode } from 'react'
import { X, Check, CircleDashed, RotateCcw } from 'lucide-react'
import {
  people,
  attainment,
  results,
  type Outcome,
  type Person,
  type State,
  type Stats,
  type Action,
  type Reply,
  type Identity,
} from '../shared/model.ts'

export type Overlay =
  | 'focus'
  | 'personal'
  | 'reflect'
  | 'sales'
  | 'advance'
  | 'reset'
  | 'help'
  | 'history'
  | 'target'
  | 'switch'
  | 'selectFocus'
  | 'observe'
  | 'shops'
  | 'skills'
  | 'rating'
export type Controls = {
  who: Identity
  state: State
  show: (view: Overlay, id?: Person) => void
  save: (action: Action, person?: Person, message?: string) => Promise<Reply | null>
  busy: boolean
  close: () => void
  select: (person: Person) => void
}
export type Metrics = Pick<Stats, 'target' | 'sales' | 'count' | 'units'>
export const money = (cents: number) =>
  new Intl.NumberFormat('en-IE', {
    currency: 'EUR',
    style: 'currency',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)
export const average = (a: Metrics) => (a.count ? money(Math.round(a.sales / a.count)) : '—')
export const items = (a: Metrics) => (a.count ? (a.units / a.count).toFixed(2) : '—')
export const percent = attainment
export const dateLabel = (date: string) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
export const displayTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const duration = (seconds: number) => (seconds < 60 ? seconds + ' sec' : '1 min 30 sec')
export const personName = (id: Person) => people.find((p) => p.id === id)!.name
export const initials = (name: string) =>
  name
    .split(' ')
    .map((s) => s[0])
    .join('')
export function Avatar({ name }: { name: string }) {
  return (
    <span className={'avatar avatar-' + name[0]} aria-hidden>
      {initials(name)}
    </span>
  )
}
export function Progress({ value, label = 'Sales target progress' }: { value: number; label?: string }) {
  return (
    <div
      className="track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.min(value, 100)}
      aria-valuetext={value + '%'}
    >
      <span style={{ width: Math.min(100, value) + '%' }} />
    </div>
  )
}
export function Status({ outcome }: { outcome?: Outcome | null }) {
  const Icon = outcome === 'seen' ? Check : outcome === 'coach' ? RotateCcw : CircleDashed
  return (
    <span className={'status ' + (outcome || '')}>
      <Icon size={15} />
      {outcome ? results[outcome] : 'Pending'}
    </span>
  )
}
export function Modal({
  title,
  children,
  close,
  busy,
}: {
  title: string
  children: ReactNode
  close: () => void
  busy: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    document.body.classList.add('locked')
    return () => {
      dialog.close()
      document.body.classList.remove('locked')
    }
  }, [])
  return (
    <dialog
      aria-labelledby="modal-title"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) close()
      }}
    >
      <div className="modal-body">
        <header>
          <h2 id="modal-title">{title}</h2>
          <button className="icon-btn" aria-label="Close dialog" disabled={busy} onClick={close}>
            <X size={21} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
