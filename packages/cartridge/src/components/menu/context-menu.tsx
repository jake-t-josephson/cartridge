import { MenuContext, PopoverContext, Provider } from "react-aria-components";
import {
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/cx";

export interface ContextMenuProps extends ComponentProps<"div"> {
  /** What can be right-clicked. Include something focusable so the keyboard can reach it. */
  children: ReactNode;
  /** A `Menu` */
  menu: ReactNode;
}

/**
 * A `Menu` that opens on right-click or the keyboard's menu key. It is easy to miss,
 * so offer the same actions somewhere visible too.
 *
 * @example
 * <ContextMenu
 *   menu={<Menu aria-label="Row actions"><MenuItem id="hide">Hide</MenuItem></Menu>}
 * >
 *   <Button variant="ghost">Coffee, $4.50</Button>
 * </ContextMenu>
 */
export function ContextMenu({
  children,
  menu,
  className,
  onContextMenu,
  ...props
}: ContextMenuProps) {
  const [isOpen, setOpen] = useState(false);
  const [point, setPoint] = useState({ x: 0, y: 0 });
  const anchorRef = useRef<HTMLSpanElement>(null);

  function handleContextMenu(e: MouseEvent<HTMLDivElement>) {
    onContextMenu?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    setPoint({ x: e.clientX, y: e.clientY });
    setOpen(true);
  }

  return (
    <div
      {...props}
      className={cx("ct-context-menu", className)}
      onContextMenu={handleContextMenu}
    >
      {children}
      <span
        ref={anchorRef}
        aria-hidden="true"
        className="ct-context-menu__anchor"
        style={{ "--ct-x": `${point.x}px`, "--ct-y": `${point.y}px` } as CSSProperties}
      />
      <Provider
        values={[
          [
            PopoverContext,
            {
              trigger: "MenuTrigger",
              triggerRef: anchorRef,
              isOpen,
              onOpenChange: setOpen,
              placement: "bottom start",
              offset: 0,
            },
          ],
          [MenuContext, { onClose: () => setOpen(false), autoFocus: "first" }],
        ]}
      >
        {menu}
      </Provider>
    </div>
  );
}
