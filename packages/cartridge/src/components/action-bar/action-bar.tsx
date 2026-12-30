import { useContext, useMemo, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Toolbar } from "react-aria-components";
import { X } from "lucide-react";
import { StringsContext, useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";
import { Button, ButtonLookContext } from "../button/button";

export interface ActionBarProps extends ComponentProps<"section"> {
  /** How many are picked. The bar is gone at 0. */
  selectedCount: number;
  /** Under the count, such as their total */
  detail?: ReactNode;
  /** The ✕ and Escape */
  onClear: () => void;
  /** Up to three `Button`s. Put the rest in a `Menu`. */
  children: ReactNode;
}

/**
 * Floats at the bottom with what you can do to the picked rows of a `GridList` or `Table`.
 * On a phone it takes the place of the `AppShell`'s bottom bar while something is picked.
 * Render one at a time.
 *
 * @example
 * <ActionBar selectedCount={3} detail="$77.64" onClear={() => {}}>
 *   <Button>Review</Button>
 *   <MenuTrigger>
 *     <Button>More</Button>
 *     <Menu><MenuItem id="all">Select all</MenuItem></Menu>
 *   </MenuTrigger>
 * </ActionBar>
 */
export function ActionBar({
  selectedCount,
  detail,
  onClear,
  className,
  children,
  ...props
}: ActionBarProps) {
  const scopeAttrs = useScopeAttrs();
  const { clearLabel, selectedLabel } = useContext(StringsContext);
  const { isPreview } = useContext(ShellSlots);
  const look = useMemo(() => ({ variant: "ghost", size: "md" }) as const, []);
  if (selectedCount === 0 || typeof document === "undefined") return null;
  const count = `${selectedCount} ${selectedLabel}`;
  const bar = (
    <section
      {...scopeAttrs}
      aria-label={count}
      {...props}
      className={cx("ct-action-bar", className)}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.key === "Escape" && event.currentTarget.contains(event.target as Node))
          onClear();
      }}
    >
      <ButtonLookContext value={look}>
        <Toolbar aria-label={count} className="ct-action-bar__tools">
          <Button isIconOnly aria-label={clearLabel} onPress={onClear}>
            <X size={18} aria-hidden="true" />
          </Button>
          <div role="status" className="ct-action-bar__count">
            <span>{count}</span>
            {detail && <span className="ct-action-bar__detail">{detail}</span>}
          </div>
          {children}
        </Toolbar>
      </ButtonLookContext>
    </section>
  );
  return isPreview ? bar : createPortal(bar, document.body);
}
