import {
  Button,
  MenuContext,
  type MenuProps,
  MenuTrigger,
  PopoverContext,
  type PopoverProps,
} from "react-aria-components";
import {
  useContext,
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

  function handleContextMenu(e: MouseEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.target as Node)) return;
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
      <MenuTrigger isOpen={isOpen} onOpenChange={setOpen}>
        <span aria-hidden="true">
          <Button
            excludeFromTabOrder
            className="ct-context-menu__anchor"
            style={
              { "--ct-x": `${point.x}px`, "--ct-y": `${point.y}px` } as CSSProperties
            }
          />
        </span>
        <AtPointer>{menu}</AtPointer>
      </MenuTrigger>
    </div>
  );
}

function AtPointer({ children }: { children: ReactNode }) {
  const menu = useContext(MenuContext) as MenuProps<object>;
  const popover = useContext(PopoverContext) as PopoverProps;
  return (
    <MenuContext value={{ ...menu, autoFocus: "first" }}>
      <PopoverContext value={{ ...popover, offset: 0 }}>{children}</PopoverContext>
    </MenuContext>
  );
}
