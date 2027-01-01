import { Fragment, type ReactNode, useMemo, useState } from "react";
import { Alert } from "../components/alert";
import { AlertDialog } from "../components/alert-dialog";
import { Button } from "../components/button";
import { DialogTrigger } from "../components/dialog";
import { Stack } from "../components/stack";
import { useStrings } from "../provider/ui-provider";
import { useRun } from "../utils/use-run";
import { type ScreenAction, runAction } from "./action";
import { type ScreenRules, type ScreenValue, checkScreen } from "./check";
import { isObject, own } from "./schema";

export interface ScreenProps extends ScreenRules {
  /** The screen, as data. It can come straight from an agent: it is checked before it is drawn. */
  value: unknown;
  /** What to show when the screen doesn't fit the rules, such as the page as it is without an agent. Without it, a message says so. */
  fallback?: ReactNode;
}

function ActionButton({ action, input }: { action: ScreenAction; input: unknown }) {
  const strings = useStrings();
  const [isPending, setPending] = useState(false);
  const { hasFailed, run } = useRun(setPending);
  const start = async () => {
    await runAction(action, input);
  };
  if (action.tone !== "danger")
    return (
      <Stack gap="xs" align="start">
        <Button variant="outline" isPending={isPending} onPress={() => void run(start)}>
          {action.title}
        </Button>
        {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
      </Stack>
    );
  return (
    <DialogTrigger>
      <Button variant="outline" tone="danger">
        {action.title}
      </Button>
      <AlertDialog
        tone="danger"
        title={action.title}
        description={action.description}
        confirmLabel={action.title}
        onConfirm={start}
      />
    </DialogTrigger>
  );
}

function draw(node: ScreenValue, rules: ScreenRules): ReactNode {
  const props = node.props ?? {};
  const part = own(rules.parts, node.type);
  if (!part) {
    const action = rules.actions?.find(({ name }) => name === props.action);
    return action && <ActionButton action={action} input={props.input ?? {}} />;
  }
  const inside = Array.isArray(node.children)
    ? node.children.map((child, i) => (
        <Fragment key={`${i} ${child.type}`}>{draw(child, rules)}</Fragment>
      ))
    : node.children;
  return part.render(props as never, inside);
}

/**
 * Draws a screen that an agent wrote as data, from the parts and actions you allow. It is checked
 * first, and a screen with a mistake isn't drawn. An agent can't bring its own code, styles or
 * addresses, and a button always says what its action does.
 *
 * @example
 * <Screen
 *   parts={screenParts}
 *   value={{
 *     type: "Card",
 *     props: { title: "Your trip" },
 *     children: [
 *       {
 *         type: "Grid",
 *         props: { columns: 2 },
 *         children: [
 *           { type: "Stat", props: { label: "Days left", value: "12" } },
 *           { type: "Stat", props: { label: "Booked", value: "3 of 5" } },
 *         ],
 *       },
 *       { type: "Text", children: "The train and one hotel are still open." },
 *     ],
 *   }}
 * />
 */
export function Screen({ value, parts, actions, fallback }: ScreenProps) {
  const strings = useStrings();
  const isFine = useMemo(
    () => checkScreen(value, { parts, actions }).length === 0,
    [value, parts, actions],
  );
  if (!isFine || !isObject(value))
    return fallback === undefined ? (
      <Alert tone="warning">{strings.screenFailed}</Alert>
    ) : (
      fallback
    );
  return draw(value as unknown as ScreenValue, { parts, actions });
}
