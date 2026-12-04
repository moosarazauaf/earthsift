/** Matching for the command palette: every word typed must appear; starts of words count most. */

export interface Command {
  id: string;
  group: "Places" | "Live" | "Layers" | "Analyses" | "Tools" | "Ask";
  label: string;
  /** A line of detail under the label. */
  hint?: string;
  /** Extra words people may type for it ("smog" for air quality). */
  words?: string;
  /** Its keyboard shortcut, shown at the right. */
  keys?: string;
  /** For a layer or feed: whether it is on now. */
  on?: boolean;
  run: () => void;
}

export const GROUP_ORDER: Command["group"][] = ["Places", "Live", "Layers", "Analyses", "Tools", "Ask"];

/** A score for how well the text fits the query; 0 when some word is missing. */
export function score(query: string, label: string, words = ""): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const l = label.toLowerCase(), text = `${l} ${words.toLowerCase()}`;
  let total = l.startsWith(q) ? 8 : l.includes(q) ? 4 : 0;
  for (const token of q.split(/\s+/)) {
    const at = text.indexOf(token);
    if (at < 0) return 0;
    total += at === 0 || /[\s,:(-]/.test(text[at - 1]!) ? 3 : 1;
  }
  return total;
}

/** The commands that fit, best first within each group, groups in a fixed order. */
export function matchCommands(commands: Command[], query: string, perGroup = 6): Command[] {
  const scored = commands.map((c) => ({ c, s: score(query, c.label, `${c.words ?? ""} ${c.hint ?? ""}`) })).filter((x) => x.s > 0);
  return GROUP_ORDER.flatMap((g) => scored.filter((x) => x.c.group === g).sort((a, b) => b.s - a.s).slice(0, perGroup).map((x) => x.c));
}
