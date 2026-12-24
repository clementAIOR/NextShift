import { useState } from 'react'
import { Building2, ChartNoAxesCombined, ChevronDown, Store, Star } from 'lucide-react'
import {
  boutiques,
  teamAt,
  locationOf,
  type State,
  type LocationReport,
  type Daily,
  type Boutique,
} from '../shared/model.ts'
import { metrics, captions, value, type Metric } from '../shared/report.ts'
import { LocationDetails, Numbers } from './Team'
import { money, percent, Progress, type Controls } from './ui'

const colors = ['#3c51c8', '#087964', '#bf5c16']
const venue = (id: Boutique) => boutiques.find((b) => b.id === id)!
const short = (date: string) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
function fmt(v: number | null, m: Metric) {
  if (v === null) return '—'
  if (m === 'sales' || m === 'average') return money(Math.round(v))
  if (m === 'items') return v.toFixed(2)
  if (m === 'rating') return v.toFixed(1)
  return Number(v.toFixed(1)) + '%'
}
function usePick<T extends string>(key: string, options: T[], fallback: T) {
  const [active, set] = useState<T>(
    () => options.find((id) => id === sessionStorage.getItem(key)) ?? fallback,
  )
  const change = (next: T) => {
    sessionStorage.setItem(key, next)
    set(next)
  }
  return [active, change] as const
}

function TimeChart({
  reports,
  days,
  metric,
}: {
  reports: LocationReport[]
  days: number
  metric: Metric
}) {
  const [cursor, setCursor] = useState(days - 1)
  const series = reports.map((r) => r.past.slice(-days))
  const data = series.map((rows) =>
    Array.from({ length: days }, (_, i) => {
      const row = rows[i - days + rows.length]
      return { row, v: row ? value([row], metric) : null }
    }),
  )
  const points = data.flat().flatMap((p) => (p.v === null ? [] : [p.v]))
  const pct = !['sales', 'average', 'items', 'rating'].includes(metric)
  const high =
    metric === 'rating'
      ? 5
      : pct
        ? Math.max(100, Math.ceil(Math.max(...points) / 20) * 20)
        : metric === 'items'
          ? Math.max(2, Math.ceil(Math.max(...points)))
          : Math.max(10000, Math.ceil(Math.max(...points) / 10000) * 10000)
  const low = metric === 'rating' ? 1 : 0
  const axis = (amount: number) =>
    metric === 'items' || metric === 'rating' ? String(amount) : fmt(amount, metric)
  const x = (n: number) => (n * 1000) / (days - 1)
  const y = (v: number) => 196 - ((v - low) / (high - low)) * 182
  const current = data.map((s) => s[cursor])
  return (
    <div className="trend-wrap">
      <div className="graph">
        <div className="ykeys">
          {[high, (high + low) / 2, low].map((t) => (
            <span key={t}>{axis(t)}</span>
          ))}
        </div>
        <div
          className="plot"
          onPointerMove={(e) => {
            const bounds = e.currentTarget.getBoundingClientRect()
            setCursor(
              Math.max(
                0,
                Math.min(days - 1, Math.round(((e.clientX - bounds.left) / bounds.width) * (days - 1))),
              ),
            )
          }}
        >
          <svg
            viewBox="0 0 1000 210"
            preserveAspectRatio="none"
            role="img"
            aria-label={
              metrics[metric] +
              ' across ' +
              days +
              ' completed shifts. Use the slider to inspect each shift.'
            }
          >
            {[14, 59.5, 105, 150.5, 196].map((row) => (
              <line
                key={row}
                x1={0}
                x2={1000}
                y1={row}
                y2={row}
                stroke="#e4e8f1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <line
              x1={x(cursor)}
              x2={x(cursor)}
              y1={3}
              y2={207}
              stroke="#a1abbd"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
            {data.map((line, k) => (
              <path
                key={k}
                d={line
                  .map((p, i) =>
                    p.v === null ? '' : (i && line[i - 1].v !== null ? 'L' : 'M') + x(i) + ' ' + y(p.v),
                  )
                  .join(' ')}
                fill="none"
                stroke={colors[k]}
                strokeWidth="2.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {data.map((rows, k) =>
            rows.map(
              ({ v }, n) =>
                v !== null && (
                  <i
                    key={k + '-' + n}
                    className={'point ' + (cursor === n ? 'lit' : '')}
                    style={{ left: x(n) / 10 + '%', top: y(v) / 2.1 + '%', background: colors[k] }}
                  />
                ),
            ),
          )}
        </div>
      </div>
      <div className="scrub">
        <span>{days} shifts ago</span>
        <input
          aria-label="Inspect completed shift"
          type="range"
          min={0}
          max={days - 1}
          value={cursor}
          onChange={(e) => setCursor(Number(e.target.value))}
        />
        <span>Last closed</span>
      </div>
      <div className="chart-focus" aria-live="polite">
        {current.map(({ row, v }, i) => (
          <div key={reports[i].shop}>
            <div className="inline">
              <i style={{ background: colors[i] }} />
              {venue(reports[i].shop).name}
            </div>
            <div className="inline wrap">
              <b>{fmt(v, metric)}</b>
              <small>
                {row ? short(row.date) : 'No shift'}
                {metric === 'rating' && row
                  ? ' · ' + row.ratings + (row.ratings === 1 ? ' rating' : ' ratings')
                  : ''}
              </small>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
function Summary({
  reports,
  days,
  choose,
}: {
  reports: LocationReport[]
  days: number
  choose: (id: Boutique) => void
}) {
  const fields: Metric[] = [
    'target',
    'average',
    'items',
    'learning',
    'observed',
    'demonstrated',
    'rating',
  ]
  return (
    <section className="card analytics">
      <h2>Boutique comparison</h2>
      <p>Last {days} closed shifts at each boutique. Open a boutique to see its team and edit targets.</p>
      <div className="compare-head">
        <span>Boutique</span>
        {fields.map((m) => (
          <span key={m}>{metrics[m]}</span>
        ))}
      </div>
      {reports.map((r) => {
        const rows = r.past.slice(-days)
        const count = (field: keyof Pick<Daily, 'ratings' | 'checks' | 'headcount'>) =>
          rows.reduce((s, d) => s + d[field], 0)
        return (
          <div className="compare-row" key={r.shop}>
            <button onClick={() => choose(r.shop)}>
              <b>{venue(r.shop).name}</b>
              <small>
                {rows.length
                  ? short(rows[0].date) + ' – ' + short(rows[rows.length - 1].date)
                  : 'No closed shifts'}
              </small>
            </button>
            {fields.map((m) => (
              <div key={m} data-title={metrics[m]}>
                <b>{fmt(value(rows, m), m)}</b>
                {m === 'rating' ? (
                  <small>{count('ratings')} ratings</small>
                ) : m === 'demonstrated' ? (
                  <small>{count('checks')} checks</small>
                ) : null}
              </div>
            ))}
          </div>
        )
      })}
      <details>
        <summary>How to read these figures</summary>
        <p>
          Lessons and observations count the share of staffed advisor shifts with one or more completions.
          Multiple skills never double-count an advisor. Demonstrated counts individual skills. Guest
          ratings belong to the boutique.
        </p>
        <p>
          The figures are weighted by their underlying counts. Each store closes independently. Compare
          the date ranges and sample sizes before drawing conclusions. These figures alone cannot
          establish what caused a change in sales.
        </p>
      </details>
    </section>
  )
}
export function Office({ c, data }: { c: Controls; data: Extract<State, { role: 'office' }> }) {
  const [mode, switchView] = usePick('ns.hq', ['network', 'details'], 'network')
  const [period, pick] = usePick('ns.period', ['7', '14', '28'], '7')
  const [metric, setMetric] = usePick<Metric>('ns.metric', Object.keys(metrics) as Metric[], 'target')
  const days = Number(period)
  const shop = locationOf(c.who.person)
  function choose(id: Boutique) {
    switchView('details')
    if (data.shop !== id) c.select(teamAt(id)[0].id)
    window.scrollTo(0, 0)
  }
  const network = data.network
  return (
    <>
      <div className="switch-view" role="group" aria-label="Head office views">
        <button aria-pressed={mode === 'network'} onClick={() => switchView('network')}>
          <Building2 size={17} />
          All boutiques
        </button>
        <button aria-pressed={mode === 'details'} onClick={() => switchView('details')}>
          <Store size={17} />
          Team & targets
        </button>
      </div>
      {mode === 'details' ? (
        <>
          <div className="spread wrap boutique-title">
            <div className="stack">
              <h2>
                {shop.name} · {shop.city}
              </h2>
              <span className="subtle">Open shift · {short(data.date)}</span>
            </div>
            <button className="secondary" onClick={() => c.show('shops')}>
              Switch boutique
              <ChevronDown size={16} />
            </button>
          </div>
          <Numbers c={c} />
          <LocationDetails c={c} team={data.staff} changes={data.changes} activity={data.activity} />
        </>
      ) : (
        <div className="office">
          <section className="live-grid" aria-label="Open shifts">
            {network.map(({ shop: id, live: r }, i) => {
              const location = venue(id)
              return (
                <button
                  key={id}
                  className="card live"
                  onClick={() => choose(id)}
                  aria-label={'Open ' + location.name + ' team and targets'}
                >
                  <div className="spread">
                    <b className="inline">
                      <i style={{ background: colors[i] }} />
                      {location.name}
                    </b>
                    <span className="live-badge">Open · {short(r.date)}</span>
                  </div>
                  <small>
                    {location.city} · {location.traffic}
                  </small>
                  <div className="spread live-num">
                    <div>
                      <strong>{money(r.sales)}</strong> <small>of {money(r.target)}</small>
                    </div>
                    <b>{percent(r)}%</b>
                  </div>
                  <Progress value={percent(r)} label={location.name + ' sales target'} />
                  <div className="spread wrap live-sub">
                    <span>
                      {r.lessons}/{r.headcount} lessons
                    </span>
                    <span>
                      {r.observations}/{r.headcount} observed
                    </span>
                    <span className="inline">
                      <Star size={14} />
                      {r.ratings
                        ? fmt(value([r], 'rating'), 'rating') + ' (' + r.ratings + ')'
                        : 'No ratings'}
                    </span>
                  </div>
                </button>
              )
            })}
          </section>
          <section className="card analytics">
            <div className="spread wrap">
              <h2 className="inline">
                <ChartNoAxesCombined size={22} />
                Performance over time
              </h2>
              <div className="periods" role="group" aria-label="Completed shifts">
                {(['7', '14', '28'] as const).map((n) => (
                  <button key={n} aria-pressed={period === n} onClick={() => pick(n)}>
                    {n} shifts
                  </button>
                ))}
              </div>
            </div>
            <div className="metric-filter">
              <div className="select-box">
                <select
                  aria-label="Trend metric"
                  value={metric}
                  onChange={(e) => setMetric(e.target.value as Metric)}
                >
                  {Object.entries(metrics).map(([id, title]) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={17} />
              </div>
              <p>{captions[metric]}</p>
            </div>
            <TimeChart reports={network} days={days} metric={metric} key={days} />
          </section>
          <Summary reports={network} days={days} choose={choose} />
        </div>
      )}
    </>
  )
}
