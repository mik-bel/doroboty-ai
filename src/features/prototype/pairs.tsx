import { useEffect, useState } from "react";
import { Link } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import pairsFile from "./data/pairs.json" with { type: "json" };
import peopleFile from "./data/pairs-people.json" with { type: "json" };
import { currentPerson } from "./model";
import { usePrototype } from "./store";
import { PageTitle, Notice, Empty } from "./shell";

/**
 * Test E1 (rev 3): the recruiter compares answers written without and with the assistant's
 * follow-up questions about the candidate's own contribution, and chooses whom to invite.
 *  - P1: the same person, two versions (text after today's assistant / text after follow-up questions).
 *  - P2: two different people, both in the same condition (without or with questions; drawn per recruiter).
 * Data and answers are kept apart from the prototype state (own localStorage key, own schema),
 * so they do not touch application import/export or the stage workflow.
 */
export const PAIRS_STORAGE_KEY = "doroboty.pairs.v2";
// "plain"/"questions": P1 versions. "c1"/"c2": P2 candidates in the order of the data file.
const versionSchema = z.enum(["plain", "questions", "c1", "c2"]);
const conditionSchema = z.enum(["plain", "questions"]);
const choiceSchema = z.enum(["first", "second", "both", "neither"]);
const ratingSchema = z.object({
  firstShown: versionSchema,
  condition: conditionSchema.nullable(),
  choice: choiceSchema.nullable(),
  reason: z.string().max(2000),
  savedAt: z.iso.datetime().nullable(),
});
const storeSchema = z.object({
  version: z.literal(2),
  raters: z.record(z.string(), z.record(z.string(), ratingSchema)),
  // Order of the pairs, drawn once per recruiter.
  orders: z.record(z.string(), z.array(z.string())).optional(),
});
type Store = z.infer<typeof storeSchema>;
type Rating = z.infer<typeof ratingSchema>;
type Version = z.infer<typeof versionSchema>;
type Condition = z.infer<typeof conditionSchema>;
type Choice = z.infer<typeof choiceSchema>;

type Item =
  | {
      kind: "person";
      id: string;
      category: string;
      seniority: string;
      profile: string;
      portfolio: string;
      personId: string;
      answerPlain: string;
      answerQuestions: string;
    }
  | {
      kind: "people";
      id: string;
      category: string;
      seniority: string;
      profile: string;
      portfolio: string;
      candidates: { id: string; answerPlain: string; answerQuestions: string }[];
    };
const pairs: Item[] = [
  ...pairsFile.pairs.map((p): Item => ({ kind: "person", ...p })),
  ...peopleFile.pairs.map((p): Item => ({ kind: "people", ...p })),
];
const categoryLabels: Record<string, string> = { build: "Build", apply: "Apply", lead: "Lead" };
const seniorityLabels: Record<string, string> = { mid: "mid", senior: "senior" };
const choiceLabels: Record<Choice, string> = {
  first: "Zaprosiłbym wersję 1",
  second: "Zaprosiłbym wersję 2",
  both: "Zaprosiłbym w obu wersjach",
  neither: "Nie zaprosiłbym w żadnej wersji",
};
const peopleChoiceLabels: Record<Choice, string> = {
  first: "Zaprosiłbym kandydata 1",
  second: "Zaprosiłbym kandydata 2",
  both: "Zaprosiłbym obu kandydatów",
  neither: "Nie zaprosiłbym żadnego z nich",
};

function loadStore(): Store {
  try {
    const raw = window.localStorage.getItem(PAIRS_STORAGE_KEY);
    if (raw) return storeSchema.parse(JSON.parse(raw));
  } catch {
    /* unreadable save: start empty, the next save overwrites it */
  }
  return { version: 2, raters: {} };
}
function saveStore(store: Store) {
  try {
    window.localStorage.setItem(PAIRS_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}
function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function coin(): boolean {
  return crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 0;
}
// Order, version order and P2 conditions are drawn once per recruiter and kept across reloads.
function withOrder(store: Store, personId: string): Store {
  const next = structuredClone(store);
  const mine = (next.raters[personId] ??= {});
  const known = (next.orders ??= {})[personId] ?? [];
  const kept = known.filter((id) => pairs.some((p) => p.id === id));
  const fresh = shuffle(pairs.map((p) => p.id).filter((id) => !kept.includes(id)));
  next.orders[personId] = known.length ? [...kept, ...fresh] : fresh;
  // Half of the P2 pairs (rounded up) are shown with questions, the rest without.
  const people = shuffle(pairs.filter((p) => p.kind === "people" && !mine[p.id]));
  const conditions = new Map<string, Condition>(
    people.map((p, i) => [p.id, i < Math.ceil(people.length / 2) ? "questions" : "plain"]),
  );
  for (const p of pairs)
    mine[p.id] ??= {
      firstShown: p.kind === "people" ? (coin() ? "c1" : "c2") : coin() ? "plain" : "questions",
      condition: p.kind === "people" ? (conditions.get(p.id) ?? "plain") : null,
      choice: null,
      reason: "",
      savedAt: null,
    };
  return next;
}
function orderedPairs(store: Store, personId: string): Item[] {
  const order = store.orders?.[personId] ?? [];
  return order.flatMap((id) => pairs.filter((p) => p.id === id));
}
function otherVersion(v: Version): Version {
  return { plain: "questions", questions: "plain", c1: "c2", c2: "c1" }[v] as Version;
}
function text(item: Item, version: Version, condition: Condition | null) {
  if (item.kind === "people") {
    const c = item.candidates[version === "c1" ? 0 : 1];
    return condition === "questions" ? c.answerQuestions : c.answerPlain;
  }
  return version === "plain" ? item.answerPlain : item.answerQuestions;
}
function chosenVersion(rating: Rating): Version | "both" | "neither" | null {
  if (!rating.choice) return null;
  if (rating.choice === "both" || rating.choice === "neither") return rating.choice;
  return rating.choice === "first" ? rating.firstShown : otherVersion(rating.firstShown);
}

export function PairsPage() {
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const [store, setStore] = useState<Store>(() => withOrder(loadStore(), person.id));
  const [issue, setIssue] = useState("");
  const ratings = store.raters[person.id] ?? {};
  const [drafts, setDrafts] = useState<Record<string, { choice: Choice | null; reason: string }>>(
    () =>
      Object.fromEntries(
        pairs.map((p) => [
          p.id,
          { choice: ratings[p.id]?.choice ?? null, reason: ratings[p.id]?.reason ?? "" },
        ]),
      ),
  );
  useEffect(() => {
    if (!saveStore(store))
      setIssue("Zapis w przeglądarce jest niedostępny. Pobierz wyniki przed zamknięciem karty.");
    // The order is drawn once on first visit; later changes are saved by their handlers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const myPairs = orderedPairs(store, person.id);
  const done = pairs.filter((p) => ratings[p.id]?.savedAt).length;

  function save(pairId: string) {
    const draft = drafts[pairId];
    const current = (store.raters[person.id] ?? {})[pairId];
    if (!draft?.choice || !current) return;
    const next = structuredClone(store);
    next.raters[person.id][pairId] = {
      ...current,
      choice: draft.choice,
      reason: draft.reason.trim(),
      savedAt: new Date().toISOString(),
    };
    setIssue(saveStore(next) ? "" : "Nie udało się zapisać w przeglądarce. Pobierz wyniki.");
    setStore(next);
  }
  function reset() {
    const base = structuredClone(store);
    delete base.raters[person.id];
    if (base.orders) delete base.orders[person.id];
    const next = withOrder(base, person.id);
    setIssue(saveStore(next) ? "" : "Nie udało się zapisać w przeglądarce. Pobierz wyniki.");
    setStore(next);
    setDrafts(Object.fromEntries(pairs.map((p) => [p.id, { choice: null, reason: "" }])));
  }
  function download() {
    const rows = myPairs.map((p, position) => {
      const r = ratings[p.id];
      const chosen = r ? chosenVersion(r) : null;
      return {
        pairId: p.id,
        position: position + 1,
        layout: p.kind === "person" ? "P1" : "P2",
        raterId: person.id,
        personId: p.kind === "person" ? p.personId : null,
        candidateIds: p.kind === "people" ? p.candidates.map((c) => c.id) : null,
        firstShown: r?.firstShown ?? null,
        condition: r?.condition ?? null,
        choice: r?.choice ?? null,
        chosenVersion: chosen,
        chosenCandidateId:
          p.kind === "people" && (chosen === "c1" || chosen === "c2")
            ? p.candidates[chosen === "c1" ? 0 : 1].id
            : null,
        reason: r?.reason ?? "",
        savedAt: r?.savedAt ?? null,
      };
    });
    const blob = new Blob([JSON.stringify({ test: "E1-rev3", rows }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `e1-${person.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageTitle
        action={
          <Link className="text-[var(--gui-link)]" to="/app/kandydaci">
            Lista kandydatów
          </Link>
        }
      >
        Pary do oceny
      </PageTitle>
      <Notice>
        Każda para ma ten sam profil i portfolio. Różni się tylko treść odpowiedzi: w części par to
        ta sama osoba w dwóch wersjach, w części dwie różne osoby. Dla każdej pary zdecyduj, kogo
        zaprosisz na rozmowę, i napisz dlaczego. Kolejność jest losowa. Ocenione: {done} z{" "}
        {pairs.length}.
      </Notice>
      {issue && <Notice>{issue}</Notice>}
      <div className="mt-6 space-y-6">
        {myPairs.length === 0 && <Empty>Brak par do oceny.</Empty>}
        {myPairs.map((p, index) => {
          const rating = ratings[p.id];
          if (!rating) return null;
          const second = otherVersion(rating.firstShown);
          const people = p.kind === "people";
          const labels = people ? peopleChoiceLabels : choiceLabels;
          const draft = drafts[p.id] ?? { choice: null, reason: "" };
          const saved = Boolean(rating.savedAt);
          return (
            <section className="prototype-panel" key={p.id} aria-labelledby={`${p.id}-title`}>
              <h2 id={`${p.id}-title`} className="text-xl font-semibold">
                Para {index + 1} z {myPairs.length}
              </h2>
              <p className="my-2 text-muted-foreground">
                Rola: {categoryLabels[p.category]} · poziom: {seniorityLabels[p.seniority]}
                {saved ? " · zapisano" : ""}
              </p>
              <h3 className="mt-4 font-semibold">Profil kandydata</h3>
              <p>{p.profile}</p>
              <h3 className="mt-4 font-semibold">Portfolio</h3>
              <p>{p.portfolio}</p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {[
                  [people ? "Kandydat 1" : "Wersja 1", rating.firstShown],
                  [people ? "Kandydat 2" : "Wersja 2", second],
                ].map(([label, version]) => (
                  <article
                    key={label}
                    className="prototype-panel"
                    aria-label={`${label}, para ${index + 1}`}
                  >
                    <h3 className="font-semibold">{label}: odpowiedź kandydata</h3>
                    <p className="mt-2">{text(p, version as Version, rating.condition)}</p>
                  </article>
                ))}
              </div>
              <fieldset className="mt-6">
                <legend className="font-semibold">Kogo zaprosisz na rozmowę?</legend>
                <div className="mt-2 space-y-2">
                  {(Object.keys(labels) as Choice[]).map((c) => (
                    <label key={c} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={`choice-${p.id}`}
                        checked={draft.choice === c}
                        onChange={() => setDrafts({ ...drafts, [p.id]: { ...draft, choice: c } })}
                      />
                      <span>{labels[c]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="field mt-4">
                <span>Dlaczego? Własnymi słowami.</span>
                <Textarea
                  rows={3}
                  maxLength={2000}
                  value={draft.reason}
                  onChange={(e) =>
                    setDrafts({ ...drafts, [p.id]: { ...draft, reason: e.target.value } })
                  }
                />
              </label>
              <div className="mt-4">
                <Button disabled={!draft.choice} onClick={() => save(p.id)}>
                  {saved ? "Zapisz zmianę" : "Zapisz ocenę"}
                </Button>
              </div>
            </section>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="outline" onClick={download}>
          Pobierz wyniki (JSON)
        </Button>
        <Button variant="outline" onClick={reset}>
          Wyczyść moje oceny
        </Button>
      </div>
    </>
  );
}
