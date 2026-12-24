import { useState } from 'react'
import { History, Pencil, Plus, ReceiptText, Target, Wallet, ShoppingBag, Layers } from 'lucide-react'
import { summarize, type Advisor, type Activity, type Change, type Stats } from '../shared/model.ts'
import {
  Avatar,
  Progress,
  average,
  displayTime,
  items,
  money,
  percent,
  personName,
  type Controls,
} from './ui'

export function Numbers({ c }: { c: Controls }) {
  const { staff, role } = c.state
  const a = summarize(staff)
  const pct = percent(a)
  const single = role === 'advisor'
  return (
    <section className="metrics card" aria-label="Shift performance">
      <div className="metric main-metric">
        <div className="metric-label">
          <Target />
          {single ? 'Sales target' : 'Boutique target'}
        </div>
        <div className="fig">
          <strong>{money(a.sales)}</strong> <span>of {money(a.target)}</span>
          <b>{pct}%</b>
        </div>
        <Progress value={pct} />
      </div>
      <div className="metric">
        <div className="metric-label">
          <Wallet />
          Average sale
        </div>
        <strong>{average(a)}</strong>
      </div>
      <div className="metric">
        <div className="metric-label">
          <Layers />
          Items per sale
        </div>
        <strong>{items(a)}</strong>
      </div>
      <div className="metric">
        <div className="metric-label">
          <ShoppingBag />
          Transactions
        </div>
        <div className="fig">
          <strong>{a.count}</strong>
          {single && (
            <button className="soft" onClick={() => c.show('sales')}>
              <Plus size={16} />
              Log sale
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export function LocationDetails({
  c,
  team,
  changes,
  activity,
}: {
  c: Controls
  team: Stats[]
  changes: Change[]
  activity: Activity
}) {
  const indicators = [
    ['Lessons completed', activity.lessons],
    ['Optional practice completed', activity.practice],
    ['Advisors observed', activity.observations],
  ] as const
  return (
    <div className="office">
      <section className="card team-table">
        <h2>Individual targets</h2>
        <p>Changes appear in the advisor and manager views automatically.</p>
        <div className="target-row table-head">
          <span>Advisor</span>
          <span>Sales</span>
          <span>Target</span>
          <span>Progress</span>
          <span>Average sale</span>
          <span>Items / sale</span>
          <span />
        </div>
        {team.map((a) => (
          <div className="target-row" key={a.id}>
            <div className="inline">
              <Avatar name={a.name} />
              <b>{a.name}</b>
            </div>
            <div data-label="Sales">{money(a.sales)}</div>
            <div data-label="Target">{money(a.target)}</div>
            <div className="inline bar-group">
              <Progress value={percent(a)} />
              <b>{percent(a)}%</b>
            </div>
            <div data-label="Avg. sale">{average(a)}</div>
            <div data-label="Items / sale">{items(a)}</div>
            <button
              className="secondary"
              onClick={() => c.show('target', a.id)}
              aria-label={'Edit target for ' + a.name}
            >
              <Pencil size={15} />
              Edit target
            </button>
          </div>
        ))}
      </section>
      <section className="card log">
        <h2>Team learning</h2>
        <p>Each advisor counts once per activity across all skills. Postponed observations stay open.</p>
        <div className="team-progress">
          {indicators.map(([label, value]) => (
            <div key={label}>
              <div className="spread">
                <h3>{label}</h3>
                <b>
                  {value}/{team.length}
                </b>
              </div>
              <Progress label={label} value={Math.round((100 * value) / team.length)} />
            </div>
          ))}
        </div>
      </section>
      <section className="card log">
        <h2>Today’s target changes</h2>
        {!changes.length && <p>No adjustments yet. The opening targets are still in use.</p>}
        {changes.map((change) => (
          <div className="log-row" key={change.id}>
            <History size={20} />
            <div className="stack grow">
              <b>
                {personName(change.person)} · {money(change.previous)} to {money(change.target)}
              </b>
              <span className="long">{change.reason}</span>
            </div>
            <time>{displayTime(change.created)}</time>
          </div>
        ))}
      </section>
    </div>
  )
}
export function FinanceForm({ a, c, sales }: { a: Stats; c: Controls; sales: boolean }) {
  const [value, setValue] = useState(sales ? '' : String(a.target / 100))
  const [units, setUnits] = useState('1')
  const [reason, setReason] = useState('')
  const cents = Math.round(Number(value) * 100)
  const valid = cents > 0 && cents <= 100_000_000 && (sales || (cents !== a.target && !!reason.trim()))
  return (
    <form
      className="flow"
      onSubmit={async (e) => {
        e.preventDefault()
        if (
          valid &&
          (await c.save(
            sales ? { type: 'sale', cents, units: Number(units) } : { type: 'target', cents, reason },
            a.id,
            sales ? 'Sale recorded' : 'Target updated for ' + a.name,
          ))
        )
          c.close()
      }}
    >
      <p>
        {a.name} · {money(a.sales)} in sales · {percent(a)}% of target
      </p>
      <div className="fields">
        <label>
          {sales ? 'Receipt total (€)' : 'New target (€)'}
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            required
            min="0.01"
            max="1000000"
            placeholder="120.00"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        {sales && (
          <label>
            Items
            <input
              type="number"
              inputMode="numeric"
              required
              step="1"
              min={1}
              max={100}
              value={units}
              onChange={(e) => setUnits(e.target.value)}
            />
          </label>
        )}
      </div>
      {!sales && (
        <>
          <label>
            Reason for this change
            <textarea
              rows={2}
              required
              maxLength={400}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Updated trading hours"
            />
          </label>
          {cents > 0 && cents !== a.target && (
            <div className="notice">
              The same {money(a.sales)} in sales will represent {percent({ ...a, target: cents })}% of the
              revised target. The receipts will stay unchanged.
            </div>
          )}
        </>
      )}
      <div className="actions">
        <button className="primary" disabled={!valid || c.busy}>
          {sales ? 'Record sale' : 'Update target'}
        </button>
      </div>
      {sales && 'receipts' in a && (
        <div className="receipt-log">
          <h3>Today’s receipts</h3>
          {!(a as Advisor).receipts.length && <p>No receipts yet.</p>}
          {(a as Advisor).receipts.map((r) => (
            <div className="inline log-row" key={r.id}>
              <ReceiptText size={17} />
              <span className="grow">
                Receipt #{r.id} · {r.units} {r.units === 1 ? 'item' : 'items'}
              </span>
              <b>{money(r.cents)}</b>
            </div>
          ))}
        </div>
      )}
    </form>
  )
}
