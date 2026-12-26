import { useContext, useRef, useState, type ReactNode } from "react";
import type { DialogTriggerProps } from "react-aria-components";
import { StringsContext } from "../../provider/ui-provider";
import type { ActionTone } from "../../vocabulary";
import { Alert } from "../alert";
import { Button } from "../button";
import { Dialog, DialogTrigger } from "../dialog";

export interface AlertDialogProps extends Pick<
  DialogTriggerProps,
  "isOpen" | "defaultOpen" | "onOpenChange"
> {
  /** The button that opens it. Leave out when you control `isOpen`. */
  trigger?: ReactNode;
  /** The question, such as "Delete this account?" */
  title: ReactNode;
  /** What will happen, and whether it can be undone */
  description?: ReactNode;
  /** Name the action, such as "Delete" */
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger` when the action destroys something */
  tone?: ActionTone;
  /** Return a promise to show progress. If it rejects, the dialog stays open and says so. */
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

/**
 * Asks before doing one thing that matters. It runs `onConfirm` once, waits for it,
 * and closes only if it worked. For forms or anything longer, use `Dialog`.
 *
 * @example
 * <AlertDialog
 *   trigger={<Button variant="outline" tone="danger">Delete</Button>}
 *   title="Delete this budget?"
 *   description="This can't be undone."
 *   confirmLabel="Delete"
 *   tone="danger"
 *   onConfirm={async () => { await Promise.resolve(); }}
 * />
 */
export function AlertDialog({
  trigger,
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

  function handleOpenChange(open: boolean) {
    if (open) {
      confirmed.current = false;
      setFailed(false);
    } else if (!confirmed.current) {
      onCancel?.();
    }
    onOpenChange?.(open);
  }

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

  const openState = { isOpen, defaultOpen, onOpenChange: handleOpenChange };
  const dialog = (
    <Dialog
      {...(trigger ? {} : openState)}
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
          <div className="ct-alert-dialog__actions">
            <Button variant="ghost" isDisabled={isPending} onPress={close}>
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

  return trigger ? (
    <DialogTrigger {...openState}>
      {trigger}
      {dialog}
    </DialogTrigger>
  ) : (
    dialog
  );
}
