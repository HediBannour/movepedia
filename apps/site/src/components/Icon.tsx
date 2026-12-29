/** The few signs of the interface, drawn on a 24 px grid. */
const PATHS = {
  play: 'M7 4.5v15l12-7.5z',
  pause: 'M8 5v14M16 5v14',
  back: 'M16 6l-7 6 7 6M6 6v12',
  next: 'M8 6l7 6-7 6M18 6v12',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  heart: 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.2 4.2 4.2 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z',
  share: 'M12 15V4M8 7.500L12 3.500l4 4M5 12v7.500h14V12',
  sound: 'M5 9.500v5h3.500L13 18.500v-13L8.500 9.500zM16.500 9a4.200 4.200 0 0 1 0 6',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  save: 'M12 4v11M8 11.500l4 4 4-4M5 20h14',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  text: 'M4 18L9 6l5 12M5.700 14h6.600M15 18l3-7 3 7M16 15.800h4',
  eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z',
  flag: 'M6 21V4h11l-2 4 2 4H6',
  list: 'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01',
  check: 'M5 12.500l4.500 4.500L19 7',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  trash: 'M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7',
  print: 'M7 9V4h10v5M7 17H4.500V9h15v8H17M7 14h10v6H7z',
  calendar: 'M4.500 6h15v14h-15zM4.500 10h15M8.500 3.500V7M15.500 3.500V7',
} as const
export type IconName = keyof typeof PATHS

export function Icon({ name, solid }: { name: IconName; solid?: boolean }) {
  return (
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style={solid ? { fill: 'currentColor' } : undefined}>
      <path d={PATHS[name]} />
    </svg>
  )
}
