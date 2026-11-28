import {
  Separator as RACSeparator,
  type SeparatorProps,
  composeRenderProps,
} from "react-aria-components";
import { cx } from "../../utils/cx";

export type { SeparatorProps };

export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps) {
  return (
    <RACSeparator
      {...props}
      orientation={orientation}
      className={composeRenderProps(className, (cls) =>
        cx("ct-separator", cls),
      )}
      data-orientation={orientation}
    />
  );
}
