import {
  Tooltip as RACTooltip,
  type TooltipProps as RACTooltipProps,
  TooltipTrigger as RACTooltipTrigger,
  type TooltipTriggerComponentProps,
  OverlayArrow,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode, RefAttributes } from "react";
import { cx } from "../../utils/cx";
import type { Placement } from "../../vocabulary";

export interface TooltipProps extends Omit<RACTooltipProps, "placement">, RefAttributes<HTMLDivElement> {
  /** Which side it opens on */
  placement?: Placement;
}

/**
 * A short hint on hover or focus. Touch screens never show it, so nothing essential goes here.
 * For content people press, use `Popover`.
 *
 * @example
 * <TooltipTrigger>
 *   <Button isIconOnly aria-label="Refresh">↻</Button>
 *   <Tooltip>Refresh</Tooltip>
 * </TooltipTrigger>
 */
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
      {composeRenderProps(children, (content) => (
        <>
          <OverlayArrow className="ct-tooltip__arrow">
            <svg viewBox="0 0 8 4" aria-hidden="true">
              <path d="M0 0 L4 4 L8 0" />
            </svg>
          </OverlayArrow>
          {content}
        </>
      ))}
    </RACTooltip>
  );
}

export interface TooltipTriggerProps extends TooltipTriggerComponentProps {
  children: ReactNode;
}

/**
 * Pairs one focusable element with its `Tooltip`.
 *
 * @example
 * <TooltipTrigger delay={300}>
 *   <Button>Sync</Button>
 *   <Tooltip placement="top">Last synced today</Tooltip>
 * </TooltipTrigger>
 */
export function TooltipTrigger(props: TooltipTriggerProps) {
  return <RACTooltipTrigger {...props} />;
}
