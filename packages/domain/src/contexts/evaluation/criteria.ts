/** The OECD-DAC evaluation criteria and the usual kinds of evaluation. Rows, so a donor's own list is a data change, not a code branch. */
export const EVAL_CRITERIA = {
  RELEVANCE: { key: "RELEVANCE", label: "Relevance", asks: "Is the project doing the right things for the people it serves?" },
  COHERENCE: { key: "COHERENCE", label: "Coherence", asks: "How well does it fit with other work in the same place and sector?" },
  EFFECTIVENESS: { key: "EFFECTIVENESS", label: "Effectiveness", asks: "Is it achieving, or likely to achieve, its objectives?" },
  EFFICIENCY: { key: "EFFICIENCY", label: "Efficiency", asks: "Are resources turned into results well and on time?" },
  IMPACT: { key: "IMPACT", label: "Impact", asks: "What difference does it make, intended or not?" },
  SUSTAINABILITY: { key: "SUSTAINABILITY", label: "Sustainability", asks: "Will the benefits last after the project ends?" },
} as const;
export type CriterionKey = keyof typeof EVAL_CRITERIA;
export const isCriterionKey = (v: unknown): v is CriterionKey => typeof v === "string" && Object.hasOwn(EVAL_CRITERIA, v);

export const EVAL_TYPES = {
  BASELINE: { key: "BASELINE", label: "Baseline study" },
  MIDTERM: { key: "MIDTERM", label: "Mid-term review" },
  ENDLINE: { key: "ENDLINE", label: "Endline study" },
  FINAL: { key: "FINAL", label: "Final evaluation" },
  REAL_TIME: { key: "REAL_TIME", label: "Real-time review" },
  IMPACT: { key: "IMPACT", label: "Impact evaluation" },
  OTHER: { key: "OTHER", label: "Other review" },
} as const;
export type EvalTypeKey = keyof typeof EVAL_TYPES;
export const isEvalTypeKey = (v: unknown): v is EvalTypeKey => typeof v === "string" && Object.hasOwn(EVAL_TYPES, v);
