import { Check } from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { useRun } from "../../utils/use-run";
import { cx } from "../../utils/cx";
import { Alert } from "../alert";
import { Button } from "../button";
import { TextField } from "../text-field";

export interface QuestionnaireQuestion {
  /** What the answers call it */
  id: string;
  /** The question */
  title: string;
  /** Why it's asked, or what helps to answer it */
  description?: string;
  /** What to pick from. Leave it out to ask for words only. */
  options?: readonly { id: string; label: string; description?: string }[];
  /** `multiple` takes more than one option */
  selectionMode?: "single" | "multiple";
  /** Takes an answer in people's own words too. Always on without `options`. */
  allowsOther?: boolean;
  /** Needs an answer before going on */
  isRequired?: boolean;
}

export interface QuestionnaireAnswer {
  /** The `id`s of the picked options */
  selectedKeys: string[];
  /** What was typed, or nothing */
  other: string;
}

export interface QuestionnaireProps extends Omit<
  ComponentProps<"form">,
  "children" | "onSubmit"
> {
  /** The questions, asked one at a time */
  questions: readonly QuestionnaireQuestion[];
  /** Gets every answer by the `id` of its question. Return a promise to show progress; if it rejects, the answers stay and can be sent again. */
  onSubmit: (answers: Record<string, QuestionnaireAnswer>) => void | Promise<unknown>;
  /** Shows a button that leaves without answering */
  onCancel?: () => void;
  /** The words on that button */
  cancelLabel?: string;
  /** The words on the last button */
  submitLabel?: string;
}

const EMPTY: QuestionnaireAnswer = { selectedKeys: [], other: "" };

/**
 * A few questions, one at a time, such as what an agent needs to know before it starts. People can
 * go back, and nothing is sent before the last one. Works in a `Chat`, a `Card` or a `Dialog`. To
 * ask for a yes use `ChatStep` with `onApprove`; for a form that shows everything at once use fields.
 *
 * @example
 * <Questionnaire
 *   aria-label="Before I plan the trip"
 *   questions={[
 *     {
 *       id: "pace",
 *       title: "How full should the days be?",
 *       isRequired: true,
 *       options: [
 *         { id: "calm", label: "Calm", description: "One thing a day" },
 *         { id: "full", label: "Full", description: "From breakfast to dinner" },
 *       ],
 *     },
 *     { id: "avoid", title: "Anything to avoid?" },
 *   ]}
 *   onSubmit={(answers) => console.log(answers.pace?.selectedKeys)}
 * />
 */
export function Questionnaire({
  questions,
  onSubmit,
  onCancel,
  cancelLabel,
  submitLabel,
  className,
  ...props
}: QuestionnaireProps) {
  const strings = useStrings();
  const titleId = useId();
  const descriptionId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuestionnaireAnswer>>({});
  const [isSending, setSending] = useState(false);
  const { hasFailed, run } = useRun(setSending);
  const hasMoved = useRef(false);

  const at = Math.min(step, questions.length - 1);
  useEffect(() => {
    if (hasMoved.current) title.current?.focus();
  }, [at]);

  const question = questions[at];
  if (!question) return null;

  const { id, options = [], selectionMode = "single", isRequired = false } = question;
  const answer = answers[id] ?? EMPTY;
  const isLast = at === questions.length - 1;
  const asksWords = question.allowsOther || options.length === 0;
  const isAnswered = answer.selectedKeys.length > 0 || answer.other.trim() !== "";
  const canGoOn = (isAnswered || !isRequired) && !isSending;

  const keep = (change: Partial<QuestionnaireAnswer>) =>
    setAnswers((old) => ({ ...old, [id]: { ...(old[id] ?? EMPTY), ...change } }));
  const goTo = (next: number) => {
    hasMoved.current = true;
    setStep(next);
  };

  const goOn = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!canGoOn) return;
    if (!isLast) return goTo(at + 1);
    void run(() =>
      onSubmit(
        Object.fromEntries(
          questions.map((each) => {
            const given = answers[each.id] ?? EMPTY;
            return [each.id, { ...given, other: given.other.trim() }];
          }),
        ),
      ),
    );
  };

  const group = {
    "aria-labelledby": titleId,
    "aria-describedby": question.description ? descriptionId : undefined,
    className: "ct-questionnaire__options",
    isDisabled: isSending,
    isRequired,
    validationBehavior: "aria" as const,
  };
  const Choice = selectionMode === "multiple" ? Checkbox : Radio;
  const choices = options.map((option) => (
    <Choice key={option.id} value={option.id} className="ct-questionnaire__option">
      <span
        className="ct-questionnaire__mark"
        data-multiple={selectionMode === "multiple" || undefined}
        aria-hidden="true"
      >
        <Check size={12} strokeWidth={3} />
      </span>
      <span className="ct-questionnaire__words">
        <span className="ct-questionnaire__label">{option.label}</span>
        {option.description && (
          <span className="ct-questionnaire__detail">{option.description}</span>
        )}
      </span>
    </Choice>
  ));

  return (
    <form {...props} className={cx("ct-questionnaire", className)} onSubmit={goOn}>
      <header className="ct-questionnaire__head">
        {questions.length > 1 && (
          <p className="ct-questionnaire__count">
            {at + 1} {strings.ofLabel} {questions.length}
          </p>
        )}
        <h3 ref={title} id={titleId} tabIndex={-1} className="ct-questionnaire__title">
          {question.title}
        </h3>
        {question.description && (
          <p id={descriptionId} className="ct-questionnaire__detail">
            {question.description}
          </p>
        )}
      </header>
      {options.length > 0 &&
        (selectionMode === "multiple" ? (
          <CheckboxGroup
            key={id}
            {...group}
            value={answer.selectedKeys}
            onChange={(selectedKeys) => keep({ selectedKeys })}
          >
            {choices}
          </CheckboxGroup>
        ) : (
          <RadioGroup
            key={id}
            {...group}
            value={answer.selectedKeys[0] ?? null}
            onChange={(key) => keep({ selectedKeys: [key], other: "" })}
          >
            {choices}
          </RadioGroup>
        ))}
      {asksWords && (
        <TextField
          key={`${id}-other`}
          {...(options.length > 0
            ? { label: strings.otherAnswerLabel }
            : {
                "aria-labelledby": titleId,
                "aria-describedby": group["aria-describedby"],
                isRequired,
                validationBehavior: "aria" as const,
              })}
          value={answer.other}
          isDisabled={isSending}
          onChange={(other) =>
            keep(
              selectionMode === "single" && other
                ? { other, selectedKeys: [] }
                : { other },
            )
          }
        />
      )}
      {hasFailed && isLast && <Alert tone="danger">{strings.actionFailed}</Alert>}
      <footer className="ct-questionnaire__actions">
        {onCancel && (
          <Button variant="ghost" isDisabled={isSending} onPress={onCancel}>
            {cancelLabel ?? strings.cancelLabel}
          </Button>
        )}
        <span className="ct-questionnaire__space" />
        {at > 0 && (
          <Button variant="outline" isDisabled={isSending} onPress={() => goTo(at - 1)}>
            {strings.backLabel}
          </Button>
        )}
        <Button type="submit" isPending={isSending} isDisabled={!canGoOn && !isSending}>
          {isLast ? (submitLabel ?? strings.sendLabel) : strings.nextLabel}
        </Button>
      </footer>
    </form>
  );
}
