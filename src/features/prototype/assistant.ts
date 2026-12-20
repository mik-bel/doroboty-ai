// Simulated writing assistant for experiment E1 (idea I3). Deterministic local
// text rules only: no model, network or keys. A real model comes later.

export type AssistantVariant = "A" | "B";

// Questions cover only who did what (idea I3). Outcome and numbers belong to
// idea I4 (start → change → number card), tested separately in E3.
export const CONTRIBUTION_QUESTIONS = [
  "Co dokładnie zrobiłeś(-aś) sam(a) w tym projekcie?",
  "Co w tym projekcie robiły inne osoby?",
] as const;

// Sentences that today's assistant tends to drop: limits of own role, work of
// other people. Mirrors the historical case, where most own
// contribution sentences disappeared from the polished answer.
const CAVEAT =
  /(?<!\p{L})(nie|inn[aeyi]|zesp[oó][lł]\p{L}*|manager\p{L}*|menedżer\p{L}*|dyrektor\p{L}*|sponsor\p{L}*|kierownik\p{L}*|zarząd\p{L}*|po stronie|należał\p{L}*|wspólnie|uczestniczył\p{L}*)(?!\p{L})/iu;

export function splitSentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function ensureSentence(text: string) {
  const t = text.replace(/\s+/g, " ").trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

const OPENING = (jobTitle: string) => `Z zainteresowaniem aplikuję na stanowisko ${jobTitle}.`;
const CLOSING = "Chętnie opowiem więcej o swoim doświadczeniu podczas rozmowy.";

/** Variant A: today's assistant. Smooths the answer and drops caveat sentences. */
export function smoothedProposal(answer: string, jobTitle: string) {
  const kept = splitSentences(answer).filter((s) => !CAVEAT.test(s));
  const body = kept.length
    ? kept.join(" ")
    : "Mam doświadczenie w projektach wykorzystujących AI w codziennej pracy zespołu.";
  return `${OPENING(jobTitle)} ${body} ${CLOSING}`;
}

/**
 * Variant B: the assistant asks about own contribution first, keeps every
 * sentence the candidate wrote and adds their answers verbatim.
 */
export function contributionProposal(answer: string, jobTitle: string, replies: string[]) {
  const parts = [`${OPENING(jobTitle)} ${splitSentences(answer).join(" ")}`];
  const [own, others] = replies.map((r) => r.trim());
  if (own) parts.push(`Mój własny wkład: ${ensureSentence(own)}`);
  if (others) parts.push(`Praca innych osób: ${ensureSentence(others)}`);
  return parts.join("\n\n");
}

export function randomVariant(
  random: () => number = () => {
    const value = new Uint32Array(1);
    crypto.getRandomValues(value);
    return value[0] / 2 ** 32;
  },
): AssistantVariant {
  return random() < 0.5 ? "A" : "B";
}
