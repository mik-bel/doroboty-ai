import { useId, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CONTRIBUTION_QUESTIONS,
  contributionProposal,
  smoothedProposal,
  type AssistantVariant,
} from "./assistant";
import { MIN_APPLICATION_ANSWER_LENGTH, type AssistantInput } from "./model";

type Step = "idle" | "questions" | "proposal";

/**
 * Simulated writing assistant inside the application form (experiment E1).
 * A: smooths the answer. B: asks about own contribution first and keeps the
 * candidate's words. The candidate always decides whether to use the proposal.
 */
export function AnswerAssistant({
  variant,
  jobTitle,
  answer,
  disabled,
  log,
  onLog,
  onUse,
}: {
  variant: AssistantVariant;
  jobTitle: string;
  answer: string;
  disabled: boolean;
  log: AssistantInput;
  onLog: (log: AssistantInput) => void;
  onUse: (proposal: string) => void;
}) {
  const [step, setStep] = useState<Step>("idle");
  const [replies, setReplies] = useState(["", ""]);
  const [proposal, setProposal] = useState("");
  const [status, setStatus] = useState("");
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const tooShort = answer.trim().length < MIN_APPLICATION_ANSWER_LENGTH;

  function focusPanel() {
    requestAnimationFrame(() => panelRef.current?.focus());
  }
  function start() {
    setStatus("");
    onLog({ ...log, used: true, answerBeforeAssistant: log.answerBeforeAssistant || answer });
    if (variant === "B") {
      setStep("questions");
    } else {
      setProposal(smoothedProposal(answer, jobTitle));
      setStep("proposal");
    }
    focusPanel();
  }
  function finishQuestions(skip: boolean) {
    const given = skip ? ["", ""] : replies;
    onLog({
      ...log,
      used: true,
      answerBeforeAssistant: log.answerBeforeAssistant || answer,
      questions: CONTRIBUTION_QUESTIONS.map((question, i) => ({
        question,
        answer: given[i].trim(),
      })),
    });
    setProposal(contributionProposal(answer, jobTitle, given));
    setStep("proposal");
    focusPanel();
  }
  function close(message: string) {
    setStep("idle");
    setStatus(message);
  }

  return (
    <section className="application-assistant" aria-labelledby={titleId}>
      <div className="application-assistant-head">
        <h4 id={titleId}>
          <Sparkles aria-hidden="true" /> Asystent pisania
        </h4>
        {step === "idle" && (
          <Button type="button" variant="outline" disabled={disabled || tooShort} onClick={start}>
            Popraw z asystentem
          </Button>
        )}
      </div>
      {step === "idle" && (
        <p className="application-help">
          {tooShort
            ? `Napisz najpierw co najmniej ${MIN_APPLICATION_ANSWER_LENGTH} znaków, a asystent pomoże dopracować odpowiedź.`
            : "Asystent zaproponuje wersję odpowiedzi. Ty decydujesz, czy jej użyć."}
        </p>
      )}
      {step === "questions" && (
        <div className="application-assistant-panel" ref={panelRef} tabIndex={-1}>
          <p>
            Zanim poprawię tekst, odpowiedz krótko na dwa pytania. Twoje odpowiedzi zostaną w
            aplikacji Twoimi słowami.
          </p>
          {CONTRIBUTION_QUESTIONS.map((question, i) => (
            <label className="field" key={question}>
              <span>{question}</span>
              <Textarea
                rows={3}
                maxLength={2000}
                value={replies[i]}
                onChange={(e) =>
                  setReplies((r) => r.map((value, j) => (j === i ? e.target.value : value)))
                }
              />
            </label>
          ))}
          <div className="application-actions">
            <Button type="button" onClick={() => finishQuestions(false)}>
              Dalej
            </Button>
            <Button type="button" variant="outline" onClick={() => finishQuestions(true)}>
              Pomiń pytania
            </Button>
          </div>
        </div>
      )}
      {step === "proposal" && (
        <div className="application-assistant-panel" ref={panelRef} tabIndex={-1}>
          <p className="application-help">Propozycja asystenta</p>
          <blockquote className="application-assistant-proposal">{proposal}</blockquote>
          <div className="application-actions">
            <Button
              type="button"
              onClick={() => {
                onUse(proposal);
                onLog({ ...log, proposalUsed: true });
                close("Wstawiono propozycję do odpowiedzi. Możesz ją dalej edytować.");
              }}
            >
              Użyj propozycji
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => close("Zostawiono Twój tekst bez zmian.")}
            >
              Zostaw mój tekst
            </Button>
          </div>
        </div>
      )}
      <p role="status" className={status ? "application-save-status" : "sr-only"}>
        {status}
      </p>
    </section>
  );
}
