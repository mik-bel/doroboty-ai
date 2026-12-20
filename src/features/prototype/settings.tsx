import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { usePrototype } from "./store";
import { serializeState, MAX_IMPORT_BYTES } from "./storage";
import { PageTitle } from "./shell";
import { experimentModes, type State } from "./model";
import { cardFilled, hasNumber } from "./card";

const modeLabels: Record<(typeof experimentModes)[number], string> = {
  random: "Losowo (domyślnie)",
  A: "Zawsze A: dzisiejszy asystent",
  B: "Zawsze B: asystent dopytuje o własny wkład",
};
const reached = (stages: string[], ...wanted: string[]) => wanted.some((x) => stages.includes(x));
export function experimentResults(state: State) {
  return (["A", "B"] as const).map((variant) => {
    const list = state.applications.filter((a) => a.assistant?.variant === variant);
    const stages = list.map((a) => a.events.map((e) => e.stage as string));
    const held = stages.filter((x) => reached(x, "first_conversation_held")).length;
    const continued = stages.filter((x) => reached(x, "continued", "hired")).length;
    return {
      variant,
      applications: list.length,
      usedAssistant: list.filter((a) => a.assistant?.used).length,
      invited: stages.filter((x) => reached(x, "interview_invited")).length,
      held,
      continued,
      accuracy: held ? Math.round((continued / held) * 100) : null,
    };
  });
}
export function cardResults(state: State) {
  const cards = state.applications.flatMap((a) => (a.card ? [a.card] : []));
  const judged = cards.filter((c) => c.verdict && c.inUse && c.inUse !== "unknown");
  return {
    shown: cards.length,
    anyField: cards.filter((c) => cardFilled(c) > 0).length,
    allFields: cards.filter((c) => cardFilled(c) === 3).length,
    withNumber: cards.filter((c) => hasNumber(c.result)).length,
    keyGiven: cards.filter((c) => c.inUse).length,
    verdicts: cards.filter((c) => c.verdict).length,
    comparable: judged.length,
    correct: judged.filter((c) => c.verdict === c.inUse).length,
  };
}
function CardSection() {
  const { state, run } = usePrototype();
  const enabled = state.experiment?.cardEnabled === true;
  const r = cardResults(state);
  const rows = state.applications
    .filter((a) => a.card)
    .map((a) => ({
      applicationId: a.id,
      candidateId: a.candidateId,
      jobId: a.jobId,
      assistantVariant: a.assistant?.variant ?? null,
      card: { before: a.card!.before, change: a.card!.change, result: a.card!.result },
      resultHasNumber: hasNumber(a.card!.result),
      candidateKey: a.card!.inUse,
      employerVerdict: a.card!.verdict,
      stages: a.events.map((e) => ({ stage: e.stage, at: e.at })),
    }));
  const pct = (n: number, d: number) => (d ? ` (${Math.round((n / d) * 100)}%)` : "");
  return (
    <section className="prototype-panel prototype-form mt-6" aria-labelledby="card-title">
      <h2 id="card-title">Eksperyment E3: karta projektu</h2>
      <p>
        Kandydat opisuje jeden projekt w trzech krokach: jak było przed zmianą, co się zmieniło,
        jaki był wynik i po jakim czasie. Pracodawca widzi kartę na górze zgłoszenia i ocenia, czy
        rozwiązanie działało w prawdziwej pracy. Kandydat przy wysyłce podaje, czy rozwiązanie jest
        dziś używane; tej odpowiedzi pracodawca nie widzi.
      </p>
      <fieldset className="experiment-modes">
        <legend>Karta projektu w formularzu aplikacji</legend>
        <label>
          <input
            type="radio"
            name="card-enabled"
            checked={!enabled}
            onChange={() => run({ type: "card_enabled", enabled: false })}
          />
          Wyłączona (domyślnie)
        </label>
        <label>
          <input
            type="radio"
            name="card-enabled"
            checked={enabled}
            onChange={() => run({ type: "card_enabled", enabled: true })}
          />
          Włączona dla wszystkich kandydatów
        </label>
      </fieldset>
      <p className="text-sm text-muted-foreground">
        Sesje E1 i E3 prowadź osobno. Aplikacje wysłane z włączoną kartą są w eksporcie E1 oznaczone
        polem cardShown.
      </p>
      <div className="experiment-table-wrap">
        <table className="experiment-table">
          <caption>Wyniki karty (aplikacje w tej przeglądarce)</caption>
          <tbody>
            <tr>
              <th scope="row">Aplikacje z kartą w formularzu</th>
              <td>{r.shown}</td>
            </tr>
            <tr>
              <th scope="row">Wypełnione choć jedno pole</th>
              <td>
                {r.anyField}
                {pct(r.anyField, r.shown)}
              </td>
            </tr>
            <tr>
              <th scope="row">Wypełnione wszystkie trzy pola</th>
              <td>
                {r.allFields}
                {pct(r.allFields, r.shown)}
              </td>
            </tr>
            <tr>
              <th scope="row">Wynik z liczbą</th>
              <td>
                {r.withNumber}
                {pct(r.withNumber, r.shown)}
              </td>
            </tr>
            <tr>
              <th scope="row">Kandydat podał, czy rozwiązanie jest używane</th>
              <td>{r.keyGiven}</td>
            </tr>
            <tr>
              <th scope="row">Oceny pracodawcy</th>
              <td>{r.verdicts}</td>
            </tr>
            <tr>
              <th scope="row">Trafne oceny (wśród porównywalnych)</th>
              <td>
                {r.comparable
                  ? `${r.correct} z ${r.comparable}${pct(r.correct, r.comparable)}`
                  : "brak"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Porównywalne = kandydat odpowiedział „tak” albo „nie”, a pracodawca wystawił ocenę. „Wynik z
        liczbą” to proste sprawdzenie, czy w polu wyniku jest cyfra.
      </p>
      <div>
        <Button
          variant="outline"
          disabled={!rows.length}
          onClick={() =>
            downloadText("doroboty-eksperyment-e3.json", JSON.stringify({ rows }, null, 2))
          }
        >
          Eksportuj dane E3
        </Button>
      </div>
    </section>
  );
}
function ExperimentSection() {
  const { state, run } = usePrototype();
  const mode = state.experiment?.mode ?? "random";
  const results = experimentResults(state);
  const rows = state.applications
    .filter((a) => a.assistant)
    .map((a) => ({
      applicationId: a.id,
      candidateId: a.candidateId,
      jobId: a.jobId,
      variant: a.assistant!.variant,
      forced: a.assistant!.forced,
      assistantUsed: a.assistant!.used,
      proposalUsed: a.assistant!.proposalUsed,
      questions: a.assistant!.questions,
      answerBeforeAssistant: a.assistant!.answerBeforeAssistant,
      cardShown: Boolean(a.card),
      finalAnswer: a.answer,
      stages: a.events.map((e) => ({ stage: e.stage, at: e.at })),
    }));
  return (
    <section className="prototype-panel prototype-form mt-6" aria-labelledby="experiment-title">
      <h2 id="experiment-title">Eksperyment E1: asystent pisania</h2>
      <p>
        Każdy kandydat dostaje losowo wariant A (dzisiejszy asystent wygładza tekst) albo B
        (asystent najpierw pyta o własny wkład i zostawia słowa kandydata). Przydział zostaje przy
        kandydacie. Pracodawca nie widzi wariantu.
      </p>
      <fieldset className="experiment-modes">
        <legend>Wariant pokazywany kandydatom</legend>
        {experimentModes.map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="experiment-mode"
              value={value}
              checked={mode === value}
              onChange={() => run({ type: "experiment_mode", mode: value })}
            />
            {modeLabels[value]}
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-muted-foreground">
        Wymuszenie wariantu służy do pokazów i testów. Aplikacje wysłane w tym trybie są oznaczone
        jako wymuszone w eksporcie.
      </p>
      <div className="experiment-table-wrap">
        <table className="experiment-table">
          <caption>Wyniki według wariantu (aplikacje w tej przeglądarce)</caption>
          <thead>
            <tr>
              <th scope="col">Wariant</th>
              <th scope="col">Aplikacje</th>
              <th scope="col">Z asystentem</th>
              <th scope="col">Zaproszenia</th>
              <th scope="col">Rozmowy odbyte</th>
              <th scope="col">Kolejny etap</th>
              <th scope="col">Trafność zaproszeń</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.variant}>
                <th scope="row">{r.variant}</th>
                <td>{r.applications}</td>
                <td>{r.usedAssistant}</td>
                <td>{r.invited}</td>
                <td>{r.held}</td>
                <td>{r.continued}</td>
                <td>{r.accuracy === null ? "brak rozmów" : `${r.accuracy}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Trafność zaproszeń = odsetek odbytych pierwszych rozmów, po których pracodawca przeszedł do
        kolejnego etapu.
      </p>
      <div>
        <Button
          variant="outline"
          disabled={!rows.length}
          onClick={() =>
            downloadText("doroboty-eksperyment-e1.json", JSON.stringify({ mode, rows }, null, 2))
          }
        >
          Eksportuj dane eksperymentu
        </Button>
      </div>
    </section>
  );
}

export function downloadText(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function SettingsPage() {
  const { state, reset, importState, original } = usePrototype();
  const [pending, setPending] = useState<"reset" | "import" | null>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setError("Plik jest za duży (maksymalnie 2 MB).");
      return;
    }
    try {
      setRaw(await file.text());
      setPending("import");
    } catch {
      setError("Nie udało się odczytać pliku.");
    }
  }
  function confirm() {
    if (pending === "reset") {
      reset();
      setMessage("Przywrócono scenariusz początkowy.");
    } else if (importState(raw)) {
      setMessage("Dane zostały zaimportowane.");
    }
    setPending(null);
  }
  return (
    <>
      <PageTitle>Ustawienia prototypu</PageTitle>
      <section className="prototype-panel prototype-form">
        <h2>Dane scenariusza</h2>
        <p>
          Zmiany są zapisane tylko w tej przeglądarce. Wysłanie linku innej osobie nie przenosi
          Twoich danych. Eksport pozwala przekazać scenariusz lub zachować kopię przed resetem.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => downloadText("doroboty-scenariusz.json", serializeState(state))}
          >
            Eksportuj dane
          </Button>
          <Button variant="outline" render={<label />}>
            Importuj dane
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              aria-label="Importuj plik scenariusza"
              onChange={readFile}
            />
          </Button>
          {original !== null && (
            <Button
              variant="outline"
              onClick={() =>
                downloadText("doroboty-zapis-do-odzyskania.txt", original, "text/plain")
              }
            >
              Pobierz poprzedni zapis
            </Button>
          )}
        </div>
        <Button variant="destructive" onClick={() => setPending("reset")}>
          Resetuj scenariusz
        </Button>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
      </section>
      <ExperimentSection />
      <CardSection />
      <section className="prototype-panel prototype-form mt-6">
        <h2>O prototypie</h2>
        <p>
          Wybór osoby zastępuje logowanie. Asystent pisania, Match Score i podsumowania odtwarzają
          przygotowany scenariusz lub proste reguły tekstowe; nie oceniają kompetencji. Używaj
          przykładowych danych i CV.
        </p>
      </section>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(v) => {
          if (!v) setPending(null);
        }}
        title={pending === "reset" ? "Zresetować scenariusz?" : "Zastąpić dane scenariusza?"}
        description="Ta operacja zastąpi lokalne zmiany. Możesz najpierw wyeksportować dane."
        label={pending === "reset" ? "Resetuj" : "Importuj"}
        pending={false}
        onConfirm={confirm}
      />
    </>
  );
}
export function PrivacyPage() {
  return (
    <section className="prototype-section max-w-4xl">
      <h1>Prywatność prototypu</h1>
      <div className="mt-6 space-y-5">
        <p>
          Ta wersja służy do ćwiczeń i testów interfejsu. Nie wpisuj prawdziwych danych osobowych
          ani poufnych informacji.
        </p>
        <p>
          Profile, aplikacje i ustawienia pozostają w pamięci tej przeglądarki. Aplikacja nie wysyła
          ich do bazy, dostawcy AI ani systemu analitycznego. Plik eksportu zawiera cały lokalny
          scenariusz, w tym notatki.
        </p>
        <p>
          Możesz usunąć zmiany przyciskiem „Resetuj scenariusz” w ustawieniach lub wyczyścić dane
          witryny w przeglądarce. Hosting może prowadzić własne logi dostępu.
        </p>
      </div>
    </section>
  );
}
