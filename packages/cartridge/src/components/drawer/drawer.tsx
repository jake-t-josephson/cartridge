import {
  DialogTrigger as RACDialogTrigger,
  Modal as RACModal,
  ModalOverlay,
  Dialog as RACDialog,
  type DialogTriggerProps,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode } from "react";

export type DrawerSide = "left" | "right" | "top" | "bottom";

export interface DrawerTriggerProps {
  children: ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DrawerTrigger({ children, ...props }: DrawerTriggerProps) {
  return <RACDialogTrigger {...props}>{children}</RACDialogTrigger>;
}

export interface DrawerProps {
  children: ReactNode | ((props: { close: () => void }) => ReactNode);
  side?: DrawerSide;
  isDismissable?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function Drawer({
  children,
  side = "right",
  isDismissable = true,
  className,
  "aria-label": ariaLabel,
}: DrawerProps) {
  const scopeAttrs = useScopeAttrs();
  return (
    <ModalOverlay
      {...scopeAttrs}
      isDismissable={isDismissable}
      className="ct-drawer-overlay"
    >
      <RACModal
        className={composeRenderProps(className as any, (cls) =>
          ["ct-drawer", cls].filter(Boolean).join(" "),
        )}
        data-side={side}
      >
        <RACDialog
          aria-label={ariaLabel ?? "Drawer"}
          className="ct-drawer__dialog"
        >
          {({ close }) => (
            typeof children === "function" ? children({ close }) : children
          )}
        </RACDialog>
      </RACModal>
    </ModalOverlay>
  );
}
