import type { ReactNode } from "react";
import { type DialogTriggerProps } from "react-aria-components";
import { DialogTrigger, Modal, Dialog } from "../dialog";
import { Button } from "../button";

export interface AlertDialogProps extends Pick<DialogTriggerProps, "isOpen" | "defaultOpen" | "onOpenChange"> {
  trigger: ReactNode;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

export function AlertDialog({
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  onConfirm,
  onCancel,
  isOpen,
  defaultOpen,
  onOpenChange,
}: AlertDialogProps) {
  return (
    <DialogTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger}
      <Modal isDismissable={false}>
        <Dialog role="alertdialog" aria-label={title}>
          {({ close }) => (
            <div className="ct-alert-dialog" data-variant={variant}>
              <h2 className="ct-alert-dialog__title">{title}</h2>
              {description && (
                <p className="ct-alert-dialog__description">{description}</p>
              )}
              <div className="ct-alert-dialog__actions">
                <Button
                  variant="ghost"
                  onPress={() => {
                    onCancel?.();
                    close();
                  }}
                >
                  {cancelLabel}
                </Button>
                <Button
                  variant={variant === "danger" ? "danger" : "solid"}
                  onPress={async () => {
                    await onConfirm?.();
                    close();
                  }}
                >
                  {confirmLabel}
                </Button>
              </div>
            </div>
          )}
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}
