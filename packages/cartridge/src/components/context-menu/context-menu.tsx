import { useState, useRef, useCallback } from "react";
import type { ReactNode, MouseEvent } from "react";
import { Popover } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";

export interface ContextMenuProps {
  children: ReactNode;
  menu: ReactNode;
}

export function ContextMenu({ children, menu }: ContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const scopeAttrs = useScopeAttrs();

  const handleContextMenu = useCallback((e: MouseEvent) => {
    e.preventDefault();
    if (anchorRef.current) {
      anchorRef.current.style.position = "fixed";
      anchorRef.current.style.top = `${e.clientY}px`;
      anchorRef.current.style.left = `${e.clientX}px`;
      anchorRef.current.style.width = "0px";
      anchorRef.current.style.height = "0px";
    }
    setIsOpen(false);
    // Re-open on next tick so RAC re-positions correctly when re-triggered
    requestAnimationFrame(() => setIsOpen(true));
  }, []);

  return (
    <div onContextMenu={handleContextMenu} className="ct-context-menu__area">
      {children}
      <div ref={anchorRef} aria-hidden="true" style={{ position: "fixed", pointerEvents: "none" }} />
      <Popover
        {...scopeAttrs}
        triggerRef={anchorRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="bottom start"
        className="ct-context-menu"
        offset={0}
      >
        {menu}
      </Popover>
    </div>
  );
}
