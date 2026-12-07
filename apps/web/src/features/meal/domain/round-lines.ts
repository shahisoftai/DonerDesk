/** Rounds typed one per line: "key, label, first day, last day" (days counted from enrolment). Pure. */
export function parseRoundLines(text: string): { rounds: Array<{ key: string; label: string; fromDay: number; toDay: number }>; problems: string[]; badLines: number[] } {
  const rounds: Array<{ key: string; label: string; fromDay: number; toDay: number }> = [], problems: string[] = [], badLines: number[] = [];
  text.split("\n").map((l) => l.trim()).filter(Boolean).forEach((line, i) => {
    const [key = "", label = "", from = "", to = ""] = line.split(/[,;\t]/).map((c) => c.trim());
    const a = Number(from), b = Number(to);
    if (!key || !label || from === "" || to === "" || !Number.isInteger(a) || !Number.isInteger(b)) badLines.push(i + 1), problems.push(`Line ${i + 1}: write “key, name, first day, last day”, for example “base, Baseline, 0, 14”.`);
    else rounds.push({ key, label, fromDay: a, toDay: b });
  });
  return { rounds, problems, badLines };
}
export const STATE_WORD: Record<string, { word: string; tone: "good" | "warn" | "bad" | "neutral" | "info" }> = {
  DONE: { word: "Seen", tone: "good" }, DUE: { word: "Due now", tone: "info" }, UPCOMING: { word: "Not yet", tone: "neutral" }, OVERDUE: { word: "Overdue", tone: "warn" }, NOT_SEEN: { word: "Not seen", tone: "bad" }, EXITED: { word: "Left", tone: "neutral" },
};
