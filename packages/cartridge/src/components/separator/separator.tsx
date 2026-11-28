import {
  Separator as RACSeparator,
  type SeparatorProps,
  composeRenderProps,
} from "react-aria-components";

export type { SeparatorProps };

export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps) {
  return (
    <RACSeparator
      {...props}
      orientation={orientation}
      className={composeRenderProps(className, (cls) =>
        ["ct-separator", cls].filter(Boolean).join(" "),
      )}
      data-orientation={orientation}
    />
  );
}
