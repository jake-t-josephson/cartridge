import {
  Tooltip as RACTooltip,
  type TooltipProps as RACTooltipProps,
  TooltipTrigger as RACTooltipTrigger,
  type TooltipTriggerComponentProps,
  OverlayArrow,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface TooltipProps extends RACTooltipProps {
  children: ReactNode;
}

export function Tooltip({ className, children, ...props }: TooltipProps) {
  const scopeAttrs = useScopeAttrs();
  return (
    <RACTooltip
      {...props}
      {...scopeAttrs}
      className={composeRenderProps(className, (cls) =>
        cx("ct-tooltip", cls),
      )}
    >
      <OverlayArrow className="ct-tooltip__arrow">
        <svg viewBox="0 0 8 8" aria-hidden="true">
          <path d="M0 0 L4 4 L8 0" />
        </svg>
      </OverlayArrow>
      {children}
    </RACTooltip>
  );
}

export interface TooltipTriggerProps extends TooltipTriggerComponentProps {
  children: ReactNode;
}

export function TooltipTrigger(props: TooltipTriggerProps) {
  return <RACTooltipTrigger {...props} />;
}
