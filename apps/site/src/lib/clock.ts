import { elapsed, hold, run, still, type Clock } from '@movepedia/coach/timer'
import { useEffect, useState } from 'preact/hooks'

/** Keeps the screen on while `on` is true. */
export function useAwake(on: boolean) {
  useEffect(() => {
    if (!on) return
    let lock: WakeLockSentinel | null = null
    let over = false
    const stay = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const got = (await navigator.wakeLock?.request('screen')) ?? null
        if (over) void got?.release()
        else lock = got
      } catch { /* The battery is low, or the browser refuses. */ }
    }
    void stay()
    document.addEventListener('visibilitychange', stay)
    return () => {
      over = true
      document.removeEventListener('visibilitychange', stay)
      void lock?.release()
    }
  }, [on])
}

/** A clock on the page: redraws while it runs, and keeps the screen on. */
export function useClock() {
  const [state, setState] = useState<Clock>(still)
  const [now, setNow] = useState(0)
  const going = state.started !== null
  useAwake(going)
  useEffect(() => {
    if (!going) return
    let frame = 0
    const tick = () => {
      setNow(Date.now())
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [going])
  return {
    going,
    time: elapsed(state, going ? Math.max(now, state.started ?? 0) : 0),
    start: () => setState((c) => run(c, Date.now())),
    hold: () => setState((c) => hold(c, Date.now())),
    reset: () => setState(still),
    restart: () => setState(run(still, Date.now())),
    /** The exact time at the moment of a click. */
    exact: () => elapsed(state, Date.now()),
  }
}
