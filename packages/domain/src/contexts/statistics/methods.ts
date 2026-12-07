/** Every method this context can state, one row each. A screen names the method beside the figure from here. */
export interface StatMethodDef { key: string; name: string; note: string; minimumN: number }

export const STAT_METHODS: Record<string, StatMethodDef> = {
  WILSON: { key: "WILSON", name: "Wilson score interval", note: "Interval for a share; reliable for small samples and shares near 0 or 100 %.", minimumN: 1 },
  STUDENT_T: { key: "STUDENT_T", name: "Student t interval", note: "Interval for an average of recorded values.", minimumN: 2 },
  TWO_PROPORTION_Z: { key: "TWO_PROPORTION_Z", name: "Two-proportion z test", note: "Compares a share between two separate rounds.", minimumN: 2 },
  KISH_NEFF: { key: "KISH_NEFF", name: "Effective sample size (Kish)", note: "What unequal weights cost in precision.", minimumN: 1 },
};
