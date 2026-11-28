import {
  Dialog as RACDialog,
  type DialogProps as RACDialogProps,
  DialogTrigger as RACDialogTrigger,
  type DialogTriggerProps,
  Modal as RACModal,
  ModalOverlay,
  Heading,
  Button,
  composeRenderProps,
} from "react-aria-components";
import { useContext } from "react";
import { useScopeAttrs, StringsContext } from "../../provider/ui-provider";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

// ── DialogTrigger ─────────────────────────────────────────────────────────────

export interface DialogTriggerProps_ extends DialogTriggerProps {
  children: ReactNode;
}

export function DialogTrigger(props: DialogTriggerProps_) {
  return <RACDialogTrigger {...props} />;
}

// ── Modal ─────────────────────────────────────────────────────────────────────

export interface ModalProps {
  children: ReactNode;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
}

export function Modal({ children, isDismissable = true, isKeyboardDismissDisabled }: ModalProps) {
  const scopeAttrs = useScopeAttrs();
  return (
    <ModalOverlay
      {...scopeAttrs}
      className="ct-modal-overlay"
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
    >
      <RACModal className="ct-modal">
        {children}
      </RACModal>
    </ModalOverlay>
  );
}

// ── Dialog ────────────────────────────────────────────────────────────────────

export interface DialogProps extends RACDialogProps {
  title?: ReactNode;
  /** Renders the N64 stripe at the top of the dialog */
  stripe?: boolean;
}

export function Dialog({ title, stripe = false, className, children, ...props }: DialogProps) {
  const strings = useContext(StringsContext);
  return (
    <RACDialog
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-dialog", cls),
      )}
    >
      {composeRenderProps(children, (ch, { close }) => (
        <>
          {stripe && <div className="ct-stripe" data-stripe aria-hidden="true" />}
          <div className="ct-dialog__header">
            {title && (
              <Heading slot="title" className="ct-dialog__title">
                {title}
              </Heading>
            )}
            <Button
              slot="close"
              aria-label={strings.closeLabel}
              className="ct-dialog__close"
              onPress={close}
            >
              ✕
            </Button>
          </div>
          <div className="ct-dialog__body">{ch}</div>
        </>
      ))}
    </RACDialog>
  );
}
