import { type ComponentProps, type ReactNode, useState } from "react";
import { useStrings } from "../../provider/ui-provider";
import { useRun } from "../../utils/use-run";
import type { ActionTone } from "../../vocabulary";
import { Alert } from "../alert";
import { Badge } from "../badge";
import { Button } from "../button";
import { GridList, GridListItem } from "../grid-list";
import { Stack } from "../stack";
import { Text } from "../text";

/** One thing that was done, or that got a no */
export interface PastAction {
  id: string;
  /** What happened, in the app's own words, such as "Finish “Water the plants”" */
  title: string;
  /** A short value on the right, such as when */
  detail?: ReactNode;
  /** Who did it and why, or what went wrong */
  description?: ReactNode;
  /** How it ended. Only what is `done` can be undone. */
  status: "done" | "denied" | "failed" | "undone";
  /** `danger` when it can't be taken back. It then has no Undo. */
  tone?: ActionTone;
}

export interface ActionHistoryProps extends Omit<
  ComponentProps<"div">,
  "children" | "aria-label"
> {
  /** Names the list, such as "Done lately" */
  "aria-label": string;
  /** What happened, the latest first. Keep what was undone, with that `status`. */
  items: PastAction[];
  /** Takes one back. Return a promise to show progress. If it rejects, the list says so. Without it there is no Undo. */
  onUndo?: (id: string) => void | Promise<void>;
}

/**
 * What agents and people did, each with Undo where that is possible. It belongs below an
 * `ApprovalList`, which holds what still waits. For what happened to one thing over time, use
 * `Timeline`.
 *
 * @example
 * <ActionHistory
 *   aria-label="Done lately"
 *   items={[
 *     { id: "1", title: "Finish “Water the plants”", detail: "9:20 AM", description: "Claude", status: "done" },
 *     { id: "2", title: "Move “Renew passport” to Friday", detail: "Yesterday", status: "denied" },
 *   ]}
 *   onUndo={(id) => console.log("undo", id)}
 * />
 */
export function ActionHistory({
  items,
  onUndo,
  "aria-label": label,
  ...props
}: ActionHistoryProps) {
  const strings = useStrings();
  const [undoing, setUndoing] = useState<string>();
  const { hasFailed, run } = useRun();
  const endings = {
    done: { tone: "success", label: strings.doneLabel },
    denied: { tone: "neutral", label: strings.deniedLabel },
    failed: { tone: "danger", label: strings.failedLabel },
    undone: { tone: "neutral", label: strings.undoneLabel },
  } as const;
  const undo = (id: string) =>
    void run(async () => {
      setUndoing(id);
      try {
        await onUndo?.(id);
      } finally {
        setUndoing(undefined);
      }
    });

  return (
    <Stack gap="sm" {...props}>
      {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
      <GridList
        aria-label={label}
        isDivided
        items={items}
        dependencies={[undoing, onUndo, strings]}
      >
        {({ id, title, detail, description, status, tone }) => (
          <GridListItem textValue={title}>
            <Stack orientation="horizontal" gap="sm" align="center" isGrowing>
              <Stack gap="none" isGrowing>
                <Text>{title}</Text>
                {(description ?? detail) && (
                  <Text size="sm" isMuted>
                    {detail}
                    {detail && description && " · "}
                    {description}
                  </Text>
                )}
              </Stack>
              {status === "done" && tone !== "danger" && onUndo ? (
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={`${strings.undoLabel}: ${title}`}
                  isPending={undoing === id}
                  isDisabled={undoing !== undefined && undoing !== id}
                  onPress={({ target }) => {
                    target.closest<HTMLElement>('[role="row"]')?.focus();
                    undo(id);
                  }}
                >
                  {strings.undoLabel}
                </Button>
              ) : (
                <Badge tone={endings[status].tone}>{endings[status].label}</Badge>
              )}
            </Stack>
          </GridListItem>
        )}
      </GridList>
    </Stack>
  );
}
