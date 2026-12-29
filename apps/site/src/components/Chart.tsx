import { useEffect, useRef, useState } from 'preact/hooks'

export interface Mark { /** Under the axis. */ label: string; /** In the readout and in the table. */ long: string; value: number; more?: string }
interface Props { marks: Mark[]; title: string; unit: string; table: string; column: string; goal?: { value: number; label: string }; format?: (n: number) => string }

function useWidth() {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    // Drawn with the next picture: a chart that changes while the browser is still measuring makes Safari report an error.
    let next = 0
    const watch = new ResizeObserver(([e]) => {
      cancelAnimationFrame(next)
      next = requestAnimationFrame(() => setWidth(Math.floor(e.contentRect.width)))
    })
    watch.observe(box.current!)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(next)
    }
  }, [])
  return [box, width] as const
}

/** Round numbers that a reader can count with: 1, 2, 5, 10… */
export function ticks(low: number, high: number, about = 4): number[] {
  const rough = Math.max((high - low) / about, 1e-9)
  const ten = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * ten).find((n) => n >= rough)!
  const first = Math.floor(low / step + 1e-9) * step
  const list: number[] = []
  for (let v = first; ; v += step) {
    list.push(Math.round(v * 1e6) / 1e6)
    if (v >= high - 1e-9) return list
  }
}

const TOP = 26
const BOTTOM = 28
const HEIGHT = 220

function Frame({ marks, title, table, column, unit, format = String, children, box, on }: Props & { children: preact.ComponentChildren; box: preact.RefObject<HTMLDivElement | null>; on: number | null }) {
  return (
    <figure class="chart">
      <div ref={box} class="plot">
        {children}
        {on !== null && marks[on] && <p class="readout"><strong>{format(marks[on].value)} {unit}</strong> {marks[on].long}{marks[on].more && `, ${marks[on].more}`}</p>}
      </div>
      <details>
        <summary>{table}</summary>
        <div class="scroll" role="region" tabIndex={0} aria-label={title}><table><caption class="hidden">{title}</caption><thead><tr><th scope="col">{column}</th><th scope="col">{unit}</th></tr></thead><tbody>{[...marks].reverse().map((m) => <tr><th scope="row">{m.long}</th><td>{format(m.value)}{m.more && <span class="soft"> {m.more}</span>}</td></tr>)}</tbody></table></div>
      </details>
    </figure>
  )
}

/** Amounts side by side, such as sessions each week. */
export function Bars(props: Props) {
  const { marks, title, unit, goal, format = String } = props
  const [box, width] = useWidth()
  const [on, setOn] = useState<number | null>(null)
  const scale = ticks(0, Math.max(goal?.value ?? 0, 1, ...marks.map((m) => m.value)), 4).filter((v) => Number.isInteger(v))
  const top = scale.at(-1)!
  const left = 28
  const slot = (width - left) / marks.length
  const thick = Math.min(24, slot - 4)
  const y = (v: number) => TOP + (HEIGHT - TOP - BOTTOM) * (1 - v / top)
  const every = Math.ceil(56 / Math.max(slot, 1))
  return (
    <Frame {...props} box={box} on={on}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="group" aria-label={title} onPointerLeave={() => setOn(null)}>
          {scale.map((v) => <g><line class="grid" x1={left} x2={width} y1={y(v)} y2={y(v)} /><text class="tick" x={left - 8} y={y(v) + 5} text-anchor="end">{format(v)}</text></g>)}
          {marks.map((m, i) => {
            const x = left + slot * i + (slot - thick) / 2
            const h = y(0) - y(m.value)
            const r = Math.min(4, h)
            return (
              <g role="img" tabIndex={0} aria-label={`${m.long}: ${format(m.value)} ${unit}${m.more ? `, ${m.more}` : ''}`} class={on === i ? 'bar on' : 'bar'} onPointerEnter={() => setOn(i)} onPointerDown={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}>
                <rect class="hit" x={left + slot * i} y={0} width={slot} height={HEIGHT - BOTTOM} />
                {h > 0 && <path d={`M${x} ${y(0)}v${r - h}q0 ${-r} ${r} ${-r}h${thick - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`} />}
                {(marks.length - 1 - i) % every === 0 && <text class="tick" x={x + thick / 2} y={HEIGHT - 8} text-anchor="middle">{m.label}</text>}
              </g>
            )
          })}
          {goal && <g class="goal"><line x1={left} x2={width} y1={y(goal.value)} y2={y(goal.value)} /><text x={left + 4} y={y(goal.value) - 7}>{goal.label}</text></g>}
        </svg>
      )}
    </Frame>
  )
}

/** One value over time. The pointer finds the nearest date. */
export function Line(props: Props & { /** Milliseconds, one for each mark. */ times: number[] }) {
  const { marks, times, title, unit, goal, format = String } = props
  const [box, width] = useWidth()
  const [on, setOn] = useState<number | null>(null)
  const values = marks.map((m) => m.value)
  const [low, high] = [Math.min(...values, goal?.value ?? Infinity), Math.max(...values, goal?.value ?? 0)]
  const room = Math.max((high - low) * 0.15, high * 0.03)
  const scale = ticks(Math.max(0, low - room), high + room * 0.3)
  const [bottom, top] = [scale[0], scale.at(-1)!]
  const left = 12 + 8 * Math.max(...scale.map((v) => format(v).length))
  const right = 16
  const span = Math.max(1, times.at(-1)! - times[0])
  const x = (i: number) => (times.length === 1 ? (left + width - right) / 2 : left + 8 + ((width - left - right - 8) * (times[i] - times[0])) / span)
  const y = (v: number) => TOP + (HEIGHT - TOP - BOTTOM) * (1 - (v - bottom) / (top - bottom))
  const nearest = (e: PointerEvent) => {
    const at = e.clientX - (e.currentTarget as SVGElement).getBoundingClientRect().left
    setOn(marks.reduce((best, _, i) => (Math.abs(x(i) - at) < Math.abs(x(best) - at) ? i : best), 0))
  }
  const last = marks.length - 1
  const step = (e: KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!move) return
    e.preventDefault()
    setOn(Math.min(last, Math.max(0, (on ?? last) + move)))
  }
  const shown = on ?? last
  return (
    <Frame {...props} box={box} on={shown}>
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="img" tabIndex={0} aria-label={`${title}. ${marks[shown].long}: ${format(marks[shown].value)} ${unit}`} onPointerMove={nearest} onPointerDown={nearest} onPointerLeave={() => setOn(null)} onKeyDown={step} onBlur={() => setOn(null)}>
          {scale.map((v) => <g><line class="grid" x1={left} x2={width} y1={y(v)} y2={y(v)} /><text class="tick" x={left - 8} y={y(v) + 5} text-anchor="end">{format(v)}</text></g>)}
          {goal && <g class="goal"><line x1={left} x2={width} y1={y(goal.value)} y2={y(goal.value)} /><text x={left + 4} y={y(goal.value) - 7}>{goal.label}</text></g>}
          <line class="hair" x1={x(shown)} x2={x(shown)} y1={TOP - 8} y2={y(bottom)} />
          <path class="line" d={marks.map((m, i) => `${i ? 'L' : 'M'}${x(i)} ${y(m.value)}`).join('')} />
          <circle class="dot" cx={x(shown)} cy={y(marks[shown].value)} r={5} />
          <text class="tick" x={x(0)} y={HEIGHT - 8}>{marks[0].label}</text>
          {last > 0 && <text class="tick" x={x(last)} y={HEIGHT - 8} text-anchor="end">{marks[last].label}</text>}
        </svg>
      )}
    </Frame>
  )
}
