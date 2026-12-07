/** Questions typed one per line, optionally led by the criterion they answer ("Relevance: Is the project doing the right things?"). Pure. */
export const CRITERIA: Array<[string, string]> = [["RELEVANCE", "Relevance"], ["COHERENCE", "Coherence"], ["EFFECTIVENESS", "Effectiveness"], ["EFFICIENCY", "Efficiency"], ["IMPACT", "Impact"], ["SUSTAINABILITY", "Sustainability"]];

/** `names` adds the criterion words of the person's language, so “Efficacité: …” links as well as “Effectiveness: …”; a criterion's key (EFFECTIVENESS) links too. */
export function parseQuestionLines(text: string, names: Readonly<Record<string, string>> = {}): Array<{ text: string; criterion: string | null }> {
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
    const m = /^(\p{L}+)\s*:\s*(.+)$/u.exec(line);
    const word = m?.[1]?.toLowerCase();
    const hit = word ? CRITERIA.find(([key, label]) => label.toLowerCase() === word || key.toLowerCase() === word || names[key]?.toLowerCase() === word) : undefined;
    return hit ? { criterion: hit[0], text: m![2]!.trim() } : { criterion: null, text: line };
  });
}
export function questionLines(qs: Array<{ text: string; criterion: string | null }>): string {
  return qs.map((q) => { const label = CRITERIA.find(([k]) => k === q.criterion)?.[1]; return label ? `${label}: ${q.text}` : q.text; }).join("\n");
}
