import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  OverlayTriggerStateContext,
  type DialogTriggerProps,
} from "react-aria-components";
import { StringsContext } from "../../provider/ui-provider";
import type { ActionTone } from "../../vocabulary";
import { Alert } from "../alert";
import { Button } from "../button";
import { Dialog } from "../dialog";

export interface AlertDialogProps extends Pick<
  DialogTriggerProps,
  "isOpen" | "defaultOpen" | "onOpenChange"
> {
  /** The question, such as "Delete this account?" */
  title: ReactNode;
  /** What will happen, and whether it can be undone */
  description?: ReactNode;
  /** Name the action, such as "Delete" */
  confirmLabel?: string;
  /** Names the button that closes it without doing anything */
  cancelLabel?: string;
  /** `danger` when the action destroys something */
  tone?: ActionTone;
  /** Return a promise to show progress. If it rejects, the dialog stays open and says so. */
  onConfirm?: () => void | Promise<void>;
  /** Runs when it closes without the action: Cancel or Escape */
  onCancel?: () => void;
}

/**
 * Asks before doing one thing that matters. It runs `onConfirm` once, waits for it,
 * and closes only if it worked. Open it like a `Dialog`: in a `DialogTrigger`, or with
 * `isOpen`. For forms or anything longer, use `Dialog`.
 *
 * @example
 * <DialogTrigger>
 *   <Button variant="outline" tone="danger">Delete</Button>
 *   <AlertDialog
 *     title="Delete this budget?"
 *     description="This can't be undone."
 *     confirmLabel="Delete"
 *     tone="danger"
 *     onConfirm={async () => { await Promise.resolve(); }}
 *   />
 * </DialogTrigger>
 */
export function AlertDialog({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "neutral",
  onConfirm,
  onCancel,
  isOpen,
  defaultOpen,
  onOpenChange,
}: AlertDialogProps) {
  const strings = useContext(StringsContext);
  const [isPending, setPending] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const running = useRef(false);
  const confirmed = useRef(false);
  const around = useContext(OverlayTriggerStateContext);
  const isTriggered =
    isOpen === undefined && defaultOpen === undefined && around !== null;
  const isShown = isTriggered && around.isOpen;
  const wasShown = useRef(false);

  function noteOpen(open: boolean) {
    if (open) {
      confirmed.current = false;
      setFailed(false);
    } else if (!confirmed.current) {
      onCancel?.();
    }
  }

  const note = useRef(noteOpen);
  useEffect(() => {
    note.current = noteOpen;
  });
  useEffect(() => {
    if (wasShown.current === isShown) return;
    wasShown.current = isShown;
    note.current(isShown);
  }, [isShown]);

  async function confirm(close: () => void) {
    if (running.current) return;
    running.current = true;
    setPending(true);
    setFailed(false);
    try {
      await onConfirm?.();
      confirmed.current = true;
      close();
    } catch (error) {
      setFailed(true);
      reportError(error);
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return (
    <Dialog
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={
        isTriggered
          ? undefined
          : (open) => {
              noteOpen(open);
              onOpenChange?.(open);
            }
      }
      role="alertdialog"
      title={title}
      isDismissable={false}
      isKeyboardDismissDisabled={isPending}
    >
      {({ close }) => (
        <div className="ct-alert-dialog">
          {description && (
            <div className="ct-alert-dialog__description">{description}</div>
          )}
          {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
          <div className="ct-dialog__actions">
            <Button variant="outline" isDisabled={isPending} onPress={close}>
              {cancelLabel}
            </Button>
            <Button tone={tone} isPending={isPending} onPress={() => void confirm(close)}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
