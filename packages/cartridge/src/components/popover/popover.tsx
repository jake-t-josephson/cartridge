import {
  Dialog,
  type DialogProps,
  OverlayArrow,
  Popover as RACPopover,
  type PopoverProps as RACPopoverProps,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { useOpenChange } from "../../utils/use-open-change";
import type { Placement } from "../../vocabulary";
import { ButtonLookContext } from "../button/button";

export interface PopoverProps
  extends Omit<RACPopoverProps, "children" | "placement">, RefAttributes<HTMLElement> {
  /** Which side it opens on */
  placement?: Placement;
  children: DialogProps["children"];
  /** Names it for screen readers. Needed unless the content has a `<Heading slot="title">`. */
  "aria-label"?: string;
  /** Point an arrow at the button */
  showArrow?: boolean;
}

/**
 * A small panel beside the button that opened it. Goes inside `DialogTrigger`.
 * For a list of actions use `Menu`; for a hint use `Tooltip`; for a real task use `Dialog`.
 *
 * @example
 * <DialogTrigger>
 *   <Button variant="outline">Details</Button>
 *   <Popover aria-label="Details" placement="bottom">Last synced today</Popover>
 * </DialogTrigger>
 */
export function Popover({
  showArrow = false,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: PopoverProps) {
  const scopeAttrs = useScopeAttrs();
  const onOpenChange = useOpenChange(props);
  return (
    <RACPopover
      {...props}
      onOpenChange={onOpenChange}
      {...scopeAttrs}
      className={composeRenderProps(className, (cls) => cx("ct-popover", cls))}
    >
      {showArrow && (
        <OverlayArrow className="ct-popover__arrow">
          <svg viewBox="0 0 12 6" aria-hidden="true">
            <path d="M0 0 L6 6 L12 0" />
          </svg>
        </OverlayArrow>
      )}
      <ButtonLookContext value={{}}>
        <Dialog aria-label={ariaLabel} className="ct-popover__content">
          {children}
        </Dialog>
      </ButtonLookContext>
    </RACPopover>
  );
}
