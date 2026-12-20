import { useId } from "react";
import { Textarea } from "@/components/ui/textarea";
import { CARD_FIELDS, KEY_LABELS, cardFilled } from "./card";
import { cardKeys, type Application, type ProjectCardInput } from "./model";

/** Candidate side of experiment E3: optional project card in the application form. */
export function ProjectCardForm({
  value,
  disabled,
  onChange,
}: {
  value: ProjectCardInput;
  disabled: boolean;
  onChange: (value: ProjectCardInput) => void;
}) {
  const titleId = useId();
  return (
    <section className="application-form-section project-card-form" aria-labelledby={titleId}>
      <h3 id={titleId}>Karta projektu</h3>
      <p className="application-help">
        Opisz jeden projekt w trzech krokach. Pracodawca zobaczy kartę na górze Twojej aplikacji.
        Pola są opcjonalne.
      </p>
      {CARD_FIELDS.map((field, index) => (
        <label className="field" key={field.key}>
          <span>
            {index + 1}. {field.label}
          </span>
          <span className="application-help">{field.hint}</span>
          <Textarea
            rows={3}
            maxLength={2000}
            disabled={disabled}
            value={value[field.key]}
            onChange={(e) => onChange({ ...value, [field.key]: e.target.value })}
          />
        </label>
      ))}
      <fieldset className="experiment-modes" disabled={disabled}>
        <legend>
          Czy to rozwiązanie jest dziś używane? (pracodawca nie zobaczy tej odpowiedzi)
        </legend>
        {cardKeys.map((key) => (
          <label key={key}>
            <input
              type="radio"
              name="project-card-in-use"
              value={key}
              checked={value.inUse === key}
              onChange={() => onChange({ ...value, inUse: key })}
            />
            {KEY_LABELS[key]}
          </label>
        ))}
      </fieldset>
    </section>
  );
}

/** Read-only card shown above the answer. Never renders the candidate's key. */
export function ProjectCardView({ card }: { card: NonNullable<Application["card"]> }) {
  if (!cardFilled(card))
    return (
      <section className="project-card-view" aria-label="Karta projektu">
        <h3>Karta projektu</h3>
        <p className="record-caption">Kandydat nie wypełnił karty.</p>
      </section>
    );
  return (
    <section className="project-card-view" aria-label="Karta projektu">
      <h3>Karta projektu</h3>
      <dl>
        {CARD_FIELDS.map((field) => (
          <div key={field.key}>
            <dt>{field.label}</dt>
            <dd>{card[field.key].trim() || "Brak odpowiedzi"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
