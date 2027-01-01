import { type ComponentProps, type ReactNode, useState } from "react";
import type { Selection } from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { useRun } from "../../utils/use-run";
import type { ActionTone } from "../../vocabulary";
import { ActionBar } from "../action-bar";
import { Alert } from "../alert";
import { Button } from "../button";
import { GridList, GridListItem } from "../grid-list";
import { Stack } from "../stack";
import { Text } from "../text";

/** One thing an agent wants to do */
export interface ApprovalRequest {
  id: string;
  /** What will happen, in the app's own words, such as "Finish “Water the plants”". Never the agent's words: those go in `description`. */
  title: string;
  /** A short value on the right, such as who asks or when */
  detail?: ReactNode;
  /** Why, in the agent's words */
  description?: ReactNode;
  /** What would change, such as a `Diff` */
  children?: ReactNode;
  /** `danger` when it can't be taken back. It then has to be answered by itself. */
  tone?: ActionTone;
}

export interface ApprovalListProps extends Omit<
  ComponentProps<"div">,
  "children" | "aria-label"
> {
  /** Names the list, such as "Waiting for you" */
  "aria-label": string;
  /** What is waiting. Take out what has been answered. */
  items: ApprovalRequest[];
  /** Lets the agent do these. Return a promise to show progress. If it rejects, the list says so. */
  onApprove: (ids: string[]) => void | Promise<void>;
  /** Tells the agent not to do these. Takes a promise too. */
  onDeny: (ids: string[]) => void | Promise<void>;
  /** The words on the buttons that say yes */
  approveLabel?: string;
  /** The words on the buttons that say no */
  denyLabel?: string;
}

interface Answering {
  ids: string[];
  isYes: boolean;
}

/**
 * Everything agents want to do that waits for a yes, in one place. Answer one on its row, or tick
 * several and answer them together. What can't be taken back (`tone="danger"`) can't be ticked. In
 * a conversation, use `ChatStep onApprove`.
 *
 * @example
 * <ApprovalList
 *   aria-label="Waiting for you"
 *   items={[
 *     { id: "1", title: "Finish “Water the plants”", detail: "Claude", description: "You said you did it this morning." },
 *     { id: "2", title: "Move “Renew passport” to Friday", detail: "Claude" },
 *     { id: "3", title: "Delete the list “Trip”", detail: "Claude", tone: "danger" },
 *   ]}
 *   onApprove={(ids) => console.log("yes", ids)}
 *   onDeny={(ids) => console.log("no", ids)}
 * />
 */
export function ApprovalList({
  items,
  onApprove,
  onDeny,
  approveLabel,
  denyLabel,
  "aria-label": label,
  ...props
}: ApprovalListProps) {
  const strings = useStrings();
  const [selected, setSelected] = useState<Selection>(new Set());
  const [answering, setAnswering] = useState<Answering>();
  const { hasFailed, run } = useRun();
  const yes = approveLabel ?? strings.approveLabel;
  const no = denyLabel ?? strings.denyLabel;
  const alone = items.filter(({ tone }) => tone === "danger").map(({ id }) => id);
  const picked = items
    .map(({ id }) => id)
    .filter((id) => !alone.includes(id) && (selected === "all" || selected.has(id)));

  const answer = (ids: string[], isYes: boolean) =>
    void run(async () => {
      setAnswering({ ids, isYes });
      try {
        await (isYes ? onApprove : onDeny)(ids);
        setSelected(new Set());
      } finally {
        setAnswering(undefined);
      }
    });
  const button = (ids: string[], isYes: boolean, title?: string) => {
    const isMine =
      answering?.isYes === isYes && ids.every((i) => answering.ids.includes(i));
    const words = isYes ? yes : no;
    return (
      <Button
        size="sm"
        variant={title === undefined ? undefined : isYes ? "outline" : "ghost"}
        aria-label={title && `${words}: ${title}`}
        isPending={isMine}
        isDisabled={Boolean(answering) && !isMine}
        onPress={() => {
          answer(ids, isYes);
        }}
      >
        {words}
      </Button>
    );
  };

  return (
    <Stack gap="sm" {...props}>
      {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
      <GridList
        aria-label={label}
        isDivided
        items={items}
        dependencies={[answering, yes, no]}
        selectionMode="multiple"
        disabledBehavior="selection"
        disabledKeys={alone}
        selectedKeys={new Set(picked)}
        onSelectionChange={setSelected}
      >
        {({ id, title, detail, description, children }) => (
          <GridListItem textValue={title}>
            <Stack gap="sm" isGrowing>
              <Stack gap="none">
                <Stack
                  orientation="horizontal"
                  gap="sm"
                  justify="between"
                  align="baseline"
                >
                  <Text isStrong>{title}</Text>
                  {detail && (
                    <Text size="sm" isMuted>
                      {detail}
                    </Text>
                  )}
                </Stack>
                {description && (
                  <Text size="sm" isMuted>
                    {description}
                  </Text>
                )}
              </Stack>
              {children}
              <Stack orientation="horizontal" gap="sm" isWrapped>
                {button([id], true, title)}
                {button([id], false, title)}
              </Stack>
            </Stack>
          </GridListItem>
        )}
      </GridList>
      <ActionBar
        selectedCount={picked.length}
        onClear={() => {
          setSelected(new Set());
        }}
      >
        {button(picked, true)}
        {button(picked, false)}
      </ActionBar>
    </Stack>
  );
}
