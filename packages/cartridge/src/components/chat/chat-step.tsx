import { Check, ChevronDown, CircleX, Hand, TriangleAlert } from "lucide-react";
import { type ReactNode, type RefAttributes, useContext } from "react";
import { Button as RACButton, Disclosure, DisclosurePanel } from "react-aria-components";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { Tone } from "../../vocabulary";
import { Button } from "../button";
import { Spinner } from "../spinner";

export interface ChatStepProps extends RefAttributes<HTMLDivElement> {
  /** What the agent does or did, such as "Looked at your bills" */
  title: ReactNode;
  /** On the right of the title, such as how much it found */
  detail?: ReactNode;
  /** What came out, or what it wants to do. Opens with a press. */
  children?: ReactNode;
  /** `danger` when it failed, `warning` when something was off. Say it in words too. */
  tone?: Extract<Tone, "neutral" | "warning" | "danger">;
  /** While the agent is busy with it */
  isPending?: boolean;
  /** Whether what's inside shows */
  isExpanded?: boolean;
  /** Whether what's inside shows at first. On when it waits for an answer. */
  defaultExpanded?: boolean;
  /** Runs when someone opens or closes it */
  onExpandedChange?: (isExpanded: boolean) => void;
  /** Lets the agent go ahead. With it, the step waits for an answer. Leave it out once there is one. */
  onApprove?: () => void | Promise<void>;
  /** The words on the button that says yes */
  approveLabel?: string;
  /** Tells the agent not to */
  onDeny?: () => void | Promise<void>;
  /** The words on the button that says no */
  denyLabel?: string;
  className?: string;
}

const ICONS = { neutral: Check, warning: TriangleAlert, danger: CircleX };

function StepIcon({
  tone,
  isPending,
  isWaiting,
}: {
  tone: keyof typeof ICONS;
  isPending: boolean;
  isWaiting: boolean;
}) {
  if (isPending) return <Spinner size="sm" />;
  const Icon = isWaiting ? Hand : ICONS[tone];
  return <Icon size={16} aria-hidden="true" />;
}

/**
 * One thing an agent thought, looked up or changed, in a `Chat`. With `onApprove` it waits for a
 * yes first: put what would change in its children, such as a `Diff`.
 *
 * @example
 * <ChatStep title="Read the page Trip" detail="2 seconds">Found the list of things to pack.</ChatStep>
 *
 * @example
 * <ChatStep
 *   title="Change greet.ts?"
 *   onApprove={() => console.log("yes")}
 *   onDeny={() => console.log("no")}
 * >
 *   <Diff title="greet.ts" before={'const hi = "Hello";'} after={'const hi = "Hi";'} />
 * </ChatStep>
 */
export function ChatStep({
  title,
  detail,
  children,
  tone = "neutral",
  isPending = false,
  isExpanded,
  defaultExpanded,
  onExpandedChange,
  onApprove,
  approveLabel,
  onDeny,
  denyLabel,
  className,
  ref,
}: ChatStepProps) {
  const strings = useContext(StringsContext);
  const isWaiting = Boolean(onApprove ?? onDeny);
  const head = (
    <>
      <span className="ct-chat-step__icon">
        <StepIcon tone={tone} isPending={isPending} isWaiting={isWaiting} />
      </span>
      <span className="ct-chat-step__title">{title}</span>
      {detail && <span className="ct-chat-step__detail">{detail}</span>}
    </>
  );
  const answers = isWaiting && (
    <div className="ct-chat-step__answers">
      {onApprove && (
        <Button size="sm" onPress={() => void onApprove()}>
          {approveLabel ?? strings.approveLabel}
        </Button>
      )}
      {onDeny && (
        <Button size="sm" variant="outline" onPress={() => void onDeny()}>
          {denyLabel ?? strings.denyLabel}
        </Button>
      )}
    </div>
  );
  const look = {
    className: cx("ct-chat-step", className),
    "data-tone": tone,
    "data-waiting": isWaiting || undefined,
  };
  if (!children)
    return (
      <div ref={ref} {...look}>
        <div className="ct-chat-step__head">{head}</div>
        {answers}
      </div>
    );
  return (
    <Disclosure
      ref={ref}
      {...look}
      isExpanded={isExpanded}
      defaultExpanded={defaultExpanded ?? isWaiting}
      onExpandedChange={onExpandedChange}
    >
      <RACButton slot="trigger" className="ct-chat-step__head">
        {head}
        <ChevronDown size={16} className="ct-chat-step__chevron" aria-hidden="true" />
      </RACButton>
      <DisclosurePanel className="ct-chat-step__panel">
        <div className="ct-chat-step__inside">{children}</div>
      </DisclosurePanel>
      {answers}
    </Disclosure>
  );
}
