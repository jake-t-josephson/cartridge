import {
  Popover as RACPopover,
  type PopoverProps as RACPopoverProps,
  DialogTrigger,
  type DialogTriggerProps,
  Dialog,
  OverlayArrow,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface PopoverProps extends Omit<RACPopoverProps, "children"> {
  children: ReactNode;
  /** Show arrow pointing to trigger */
  arrow?: boolean;
}

export function Popover({ arrow = false, className, children, ...props }: PopoverProps) {
  const scopeAttrs = useScopeAttrs();
  return (
    <RACPopover
      {...props}
      {...scopeAttrs}
      className={composeRenderProps(className, (cls) =>
        cx("ct-popover", cls),
      )}
    >
      {arrow && (
        <OverlayArrow className="ct-popover__arrow">
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M0 0 L6 6 L12 0" />
          </svg>
        </OverlayArrow>
      )}
      <Dialog className="ct-popover__content">{children}</Dialog>
    </RACPopover>
  );
}

// ── PopoverTrigger ────────────────────────────────────────────────────────────

export interface PopoverTriggerProps extends DialogTriggerProps {
  children: ReactNode;
}

export function PopoverTrigger(props: PopoverTriggerProps) {
  return <DialogTrigger {...props} />;
}
