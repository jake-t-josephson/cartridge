import { useContext, useId, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";
import { useReturnFocus } from "../../utils/use-return-focus";
import { Button } from "../button";

export interface SidePanelProps extends Omit<ComponentProps<"aside">, "title"> {
  /** What is open. One line, so the content can have its own heading. */
  title: ReactNode;
  /** Runs with `false` when it's closed, also with Escape from inside it. Show it only while something is open. */
  onOpenChange: (isOpen: boolean) => void;
  /** The page of its own for the same thing. Shows a button that goes there. */
  href?: string;
  /** Buttons, before those that open and close it */
  actions?: ReactNode;
}

/**
 * One item opened beside the list it came from. The list still works, so picking another row
 * changes what's in here. Inside an `AppShell` it stands beside the page and scrolls by itself.
 * On a phone open the item's own page instead. For a form that has to be finished first use
 * `Dialog`.
 *
 * @example
 * <SidePanel title="RUN-1" href="/tasks/1" onOpenChange={(isOpen) => console.log(isOpen)}>
 *   <Text>Buy running shoes</Text>
 * </SidePanel>
 */
export function SidePanel({
  title,
  onOpenChange,
  href,
  actions,
  className,
  children,
  onFocus,
  onKeyDown,
  ...props
}: SidePanelProps) {
  const { side } = useContext(ShellSlots);
  const strings = useContext(StringsContext);
  const titleId = useId();
  const returnFocus = useReturnFocus();
  const panel = (
    <aside
      aria-labelledby={titleId}
      {...props}
      className={cx("ct-side-panel", className)}
      onFocus={(event) => {
        onFocus?.(event);
        returnFocus(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const isInside = event.currentTarget.contains(event.target as Node);
        const isPicking = (event.target as Element).matches(
          '[role="combobox"][aria-expanded="true"]',
        );
        if (event.key !== "Escape" || !isInside || isPicking || event.defaultPrevented)
          return;
        event.preventDefault();
        onOpenChange(false);
      }}
    >
      <header className="ct-side-panel__header">
        <span id={titleId} className="ct-side-panel__title">
          {title}
        </span>
        {actions}
        {href && (
          <Button
            href={href}
            isIconOnly
            showTooltip
            size="sm"
            variant="ghost"
            aria-label={strings.openPageLabel}
          >
            <Maximize2 size={16} aria-hidden="true" />
          </Button>
        )}
        <Button
          isIconOnly
          showTooltip
          size="sm"
          variant="ghost"
          aria-label={strings.closeLabel}
          onPress={() => onOpenChange(false)}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      </header>
      <div className="ct-side-panel__body">{children}</div>
    </aside>
  );
  return side ? createPortal(panel, side) : panel;
}
