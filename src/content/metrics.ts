/**
 * The homepage figures (Intro.tsx), exactly as supplied. From md up only the first two show; phones show all four
 * (`phoneOnly`).
 */
export type Metric = { figure: string; label: string; note?: string; phoneOnly?: boolean }

export const METRICS: Metric[] = [
  { figure: '50+', label: 'Digital products designed' },
  { figure: '$1.6M+', label: 'Capital raised by client companies' },
  { figure: '5+', label: 'Years of combined professional experience', phoneOnly: true },
  { figure: '2', label: 'Disciplines', note: 'Aurel Studio & Aurel Engineering', phoneOnly: true },
]
