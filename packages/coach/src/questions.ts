/** Questions before any programme. One "yes" is enough to stop. They live apart from safety.ts, whose patterns stop Safari before 16.4: the programmes must open there too. */
export const QUESTIONS = ['pain', 'injury', 'illness', 'heart', 'pregnancy', 'minor', 'advice'] as const
export type Question = (typeof QUESTIONS)[number]
