import { Check, TriangleAlert, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";
import type { Tone } from "../../vocabulary";
import { Spinner } from "../spinner";

export interface StepsProps extends ComponentProps<"ol"> {
  /** What the steps lead to, such as "Set up your account" */
  "aria-label": string;
  /**
   * `horizontal` above a form in parts, where a phone only names the current one. `vertical` for a plan or a history, with room for details.
   * @default "vertical"
   */
  orientation?: "horizontal" | "vertical";
  /** The `Step`s, in order */
  children?: ReactNode;
}

/**
 * Where something stands, step by step: a form in parts, an agent's plan, or a parcel on its way.
 * To let people open any part when they like, use `Tabs`.
 *
 * @example
 * <Steps aria-label="Set up your account" orientation="horizontal">
 *   <Step title="Your name" isDone onPress={() => console.log("back")} />
 *   <Step title="Household" isCurrent />
 *   <Step title="Bank" />
 * </Steps>
 *
 * @example
 * <Steps aria-label="Plan">
 *   <Step title="Read the page Trip" detail="2 s" isDone />
 *   <Step title="Look up trains" isPending />
 *   <Step title="Write the plan" description="Three days, one thing a day" />
 * </Steps>
 */
export function Steps({ orientation = "vertical", className, ...props }: StepsProps) {
  return (
    <ol {...props} className={cx("ct-steps", className)} data-orientation={orientation} />
  );
}

export interface StepProps extends Omit<ComponentProps<"li">, "title"> {
  /** What happens in it */
  title: ReactNode;
  /** More about it, under the title */
  description?: ReactNode;
  /** A short fact beside the title, such as when it was done */
  detail?: ReactNode;
  /** It's finished */
  isDone?: boolean;
  /** Where people are now */
  isCurrent?: boolean;
  /** Something is working on it */
  isPending?: boolean;
  /** `danger` when it failed, `warning` when something was off. Say it in words too. */
  tone?: Extract<Tone, "neutral" | "warning" | "danger">;
  /** Makes the title a button, such as to go back to this step */
  onPress?: () => void;
  /** What belongs to it, such as a `CodeBlock`. For `vertical`. */
  children?: ReactNode;
}

const ICONS = { neutral: Check, warning: TriangleAlert, danger: X };

/**
 * One step in `Steps`. It's still to come, unless you say otherwise.
 *
 * @example
 * <Steps aria-label="Delivery">
 *   <Step title="Sent" detail="Jan 2" isDone />
 *   <Step title="Left at the wrong door" description="We're asking the driver." tone="warning" isCurrent />
 * </Steps>
 */
export function Step({
  title,
  description,
  detail,
  isDone = false,
  isCurrent = false,
  isPending = false,
  tone = "neutral",
  onPress,
  children,
  className,
  ...props
}: StepProps) {
  const strings = useStrings();
  const Icon = ICONS[tone];
  const hasIcon = isDone || tone !== "neutral";
  return (
    <li
      {...props}
      className={cx("ct-step", className)}
      data-tone={tone}
      data-done={isDone || undefined}
      data-current={isCurrent || undefined}
      aria-current={isCurrent ? "step" : undefined}
    >
      <span
        className="ct-step__mark"
        data-numbered={(!hasIcon && !isPending) || undefined}
      >
        {isPending ? (
          <Spinner size="sm" />
        ) : (
          hasIcon && <Icon size={14} strokeWidth={3} aria-hidden="true" />
        )}
      </span>
      <div className="ct-step__about">
        <div className="ct-step__head">
          {onPress ? (
            <Button className="ct-step__title" onPress={onPress}>
              {title}
            </Button>
          ) : (
            <span className="ct-step__title">{title}</span>
          )}
          {isDone && tone === "neutral" && (
            <span className="ct-visually-hidden">{strings.doneLabel}</span>
          )}
          {hasContent(detail) && <span className="ct-step__detail">{detail}</span>}
        </div>
        {hasContent(description) && (
          <div className="ct-step__description">{description}</div>
        )}
        {hasContent(children) && <div className="ct-step__inside">{children}</div>}
      </div>
    </li>
  );
}
