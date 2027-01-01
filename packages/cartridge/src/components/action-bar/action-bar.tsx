import { useContext, useMemo, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Toolbar } from "react-aria-components";
import { X } from "lucide-react";
import { StringsContext, useScopeAttrs } from "../../provider/ui-provider";
import { useIsBrowser } from "../../utils/use-is-browser";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";
import { ShellSlots } from "../../utils/shell-slots";
import { useReturnFocus } from "../../utils/use-return-focus";
import { Button, ButtonLookContext } from "../button/button";
import { InDialogContext } from "../dialog/dialog";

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
export function ActionBar(props: ActionBarProps) {
  const isBrowser = useIsBrowser();
  if (props.selectedCount === 0 || !isBrowser) return null;
  return <Bar {...props} />;
}

function Bar({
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
  const isInDialog = useContext(InDialogContext);
  const returnFocus = useReturnFocus();
  const look = useMemo(() => ({ variant: "ghost", size: "md" }) as const, []);
  const count = `${selectedCount} ${selectedLabel}`;
  const bar = (
    <section
      {...scopeAttrs}
      aria-label={count}
      {...props}
      className={cx("ct-action-bar", className)}
      onFocus={(event) => {
        props.onFocus?.(event);
        returnFocus(event);
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        const isInside = event.currentTarget.contains(event.target as Node);
        if (event.key !== "Escape" || !isInside) return;
        event.stopPropagation();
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
            {hasContent(detail) && (
              <span className="ct-action-bar__detail">{detail}</span>
            )}
          </div>
          {children}
        </Toolbar>
      </ButtonLookContext>
    </section>
  );
  return isPreview || isInDialog ? bar : createPortal(bar, document.body);
}
