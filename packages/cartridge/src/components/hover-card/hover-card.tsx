import { useState, useRef, useCallback } from "react";
import type { ReactNode } from "react";
import { Popover, type Placement } from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";

export interface HoverCardProps {
  children: ReactNode;
  content: ReactNode;
  placement?: Placement;
  openDelay?: number;
  closeDelay?: number;
}

export function HoverCard({
  children,
  content,
  placement = "top",
  openDelay = 300,
  closeDelay = 100,
}: HoverCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scopeAttrs = useScopeAttrs();

  const open = useCallback(() => {
    clearTimeout(closeTimer.current);
    openTimer.current = setTimeout(() => setIsOpen(true), openDelay);
  }, [openDelay]);

  const close = useCallback(() => {
    clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setIsOpen(false), closeDelay);
  }, [closeDelay]);

  return (
    <>
      <div
        ref={triggerRef}
        style={{ display: "contents" }}
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
      >
        {children}
      </div>
      <Popover
        {...scopeAttrs}
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement={placement}
        className="ct-hover-card"
        isNonModal
      >
        <div
          onMouseEnter={() => clearTimeout(closeTimer.current)}
          onMouseLeave={close}
        >
          {content}
        </div>
      </Popover>
    </>
  );
}
