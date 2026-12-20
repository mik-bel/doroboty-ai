// Experiment E3 (idea I4): project card "punkt wyjścia → zmiana → liczba".
// The card asks what changed, not who did it: own contribution is idea I3 (E1).
import type { ProjectCardInput } from "./model";

export const CARD_FIELDS = [
  {
    key: "before",
    label: "Jak wyglądała ta praca przed zmianą?",
    hint: "Np. ile trwało zadanie, ile było błędów, jak często coś się powtarzało.",
  },
  {
    key: "change",
    label: "Co się zmieniło po wdrożeniu?",
    hint: "Co ludzie robią dziś inaczej niż wcześniej.",
  },
  {
    key: "result",
    label: "Jaki był wynik i po jakim czasie?",
    hint: "Liczba albo konkretna obserwacja, np. „po 2 miesiącach czas spadł z 40 do 15 minut”.",
  },
] as const;

export const KEY_LABELS = {
  used: "Tak, jest używane w codziennej pracy",
  demo: "Nie, skończyło się na pokazie lub pilotażu",
  unknown: "Nie wiem",
} as const;

export const VERDICT_LABELS = {
  used: "Działało w prawdziwej pracy",
  demo: "To był pokaz lub pilotaż",
  unknown: "Nie wiem",
} as const;

export const emptyCard = (): ProjectCardInput => ({
  before: "",
  change: "",
  result: "",
  inUse: null,
});

/** A result counts as quantified when it contains a digit. */
export function hasNumber(text: string) {
  return /\d/.test(text);
}

export function cardFilled(card: Pick<ProjectCardInput, "before" | "change" | "result">) {
  return [card.before, card.change, card.result].filter((x) => x.trim()).length;
}
