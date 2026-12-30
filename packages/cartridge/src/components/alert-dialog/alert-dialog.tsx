import { useContext, useRef, useState, type ReactNode } from "react";
import type { DialogTriggerProps } from "react-aria-components";
import { StringsContext } from "../../provider/ui-provider";
import { hasContent } from "../../utils/has-content";
import type { ActionTone } from "../../vocabulary";
import { Alert } from "../alert";
import { Button } from "../button";
import { BusyContext, Dialog } from "../dialog/dialog";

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
  confirmLabel,
  cancelLabel,
  tone = "neutral",
  onConfirm,
  onCancel,
  isOpen,
  defaultOpen,
  onOpenChange,
}: AlertDialogProps) {
  const [isPending, setPending] = useState(false);
  const confirmed = useRef(false);

  function noteOpen(open: boolean) {
    if (!open && !confirmed.current) onCancel?.();
    confirmed.current = false;
    onOpenChange?.(open);
  }

  return (
    <BusyContext value={isPending}>
      <Dialog
        isOpen={isOpen}
        defaultOpen={defaultOpen}
        onOpenChange={noteOpen}
        role="alertdialog"
        title={title}
        isDismissable={false}
      >
        {({ close }) => (
          <Question
            {...{ description, confirmLabel, cancelLabel, tone, onConfirm }}
            {...{ isPending, setPending, close }}
            onConfirmed={() => {
              confirmed.current = true;
              close();
            }}
          />
        )}
      </Dialog>
    </BusyContext>
  );
}

interface QuestionProps extends Pick<
  AlertDialogProps,
  "description" | "confirmLabel" | "cancelLabel" | "tone" | "onConfirm"
> {
  isPending: boolean;
  setPending: (isPending: boolean) => void;
  close: () => void;
  onConfirmed: () => void;
}

function Question({
  description,
  confirmLabel,
  cancelLabel,
  tone,
  onConfirm,
  isPending,
  setPending,
  close,
  onConfirmed,
}: QuestionProps) {
  const strings = useContext(StringsContext);
  const [hasFailed, setFailed] = useState(false);
  const running = useRef(false);

  async function confirm() {
    if (running.current) return;
    running.current = true;
    setPending(true);
    setFailed(false);
    try {
      await onConfirm?.();
      onConfirmed();
    } catch (error) {
      setFailed(true);
      reportError(error);
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return (
    <div className="ct-alert-dialog">
      {hasContent(description) && (
        <div className="ct-alert-dialog__description">{description}</div>
      )}
      {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
      <div className="ct-dialog__actions">
        <Button variant="outline" isDisabled={isPending} onPress={close}>
          {cancelLabel ?? strings.cancelLabel}
        </Button>
        <Button tone={tone} isPending={isPending} onPress={() => void confirm()}>
          {confirmLabel ?? strings.confirmLabel}
        </Button>
      </div>
    </div>
  );
}
