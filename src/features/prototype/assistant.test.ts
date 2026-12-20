import { describe, expect, it } from "vitest";
import { contributionProposal, randomVariant, smoothedProposal } from "./assistant";
import { effectiveVariant, initialState, stateSchema, transition, type State } from "./model";
import { experimentResults } from "./settings";

const time = "2026-12-20T10:00:00.000Z";
const raw =
  "Pracowałam nad automatyzacją obsługi zgłoszeń. Wdrożenie prowadziła inna osoba. Nie mierzyliśmy późniejszego użycia.";

function candidate(state: State = initialState()) {
  return transition(state, { type: "select_person", id: "candidate-anna" });
}
function submit(state: State) {
  return transition(
    state,
    {
      type: "submit",
      jobId: state.jobs[0].id,
      notes: "",
      generated: "",
      answer: "Approved application with sufficient context.",
      consent: true,
      assistant: { used: true, questions: [], proposalUsed: false, answerBeforeAssistant: raw },
    },
    time,
    "application-anna",
  );
}

describe("assistant proposals", () => {
  it("variant A smooths the answer and drops caveat sentences", () => {
    const text = smoothedProposal(raw, "Specjalista AI");
    expect(text).toContain("Pracowałam nad automatyzacją obsługi zgłoszeń.");
    expect(text).not.toContain("inna osoba");
    expect(text).not.toContain("Nie mierzyliśmy");
  });
  it("variant B keeps every sentence and adds the replies verbatim", () => {
    const text = contributionProposal(raw, "Specjalista AI", [
      "Sama napisałam instrukcje i przetestowałam je na 40 zgłoszeniach",
      "",
    ]);
    expect(text).toContain("Wdrożenie prowadziła inna osoba.");
    expect(text).toContain(
      "Mój własny wkład: Sama napisałam instrukcje i przetestowałam je na 40 zgłoszeniach.",
    );
    expect(text).not.toContain("Efekt i podział pracy");
  });
  it("draws both variants", () => {
    expect(randomVariant(() => 0.1)).toBe("A");
    expect(randomVariant(() => 0.9)).toBe("B");
  });
});

describe("experiment state", () => {
  it("keeps version-1 saves without experiment fields valid", () => {
    const s = initialState();
    expect(s.experiment).toBeUndefined();
    expect(stateSchema.parse(JSON.parse(JSON.stringify(s)))).toBeTruthy();
    expect(effectiveVariant(s, "candidate-anna")).toBeNull();
  });
  it("assigns once per candidate and records the shown variant", () => {
    let s = transition(candidate(), { type: "assign_variant", variant: "B" });
    s = transition(s, { type: "assign_variant", variant: "A" });
    expect(effectiveVariant(s, "candidate-anna")).toEqual({ variant: "B", forced: false });
    s = submit(s);
    expect(s.applications.at(-1)!.assistant).toMatchObject({
      variant: "B",
      forced: false,
      used: true,
      answerBeforeAssistant: raw,
    });
  });
  it("forced mode overrides the assignment and is marked", () => {
    let s = transition(candidate(), { type: "assign_variant", variant: "B" });
    s = transition(s, { type: "experiment_mode", mode: "A" });
    s = submit(s);
    expect(s.applications.at(-1)!.assistant).toMatchObject({ variant: "A", forced: true });
    expect(experimentResults(s).find((r) => r.variant === "A")!.applications).toBe(1);
  });
  it("rejects assistant data without an assignment", () => {
    expect(() => submit(candidate())).toThrow("Brak przydziału");
  });
});
