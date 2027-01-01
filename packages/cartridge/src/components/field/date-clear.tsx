import { X } from "lucide-react";
import type { RefObject } from "react";
import { Button } from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";

interface DateClearProps {
  state: { value: unknown; setValue: (value: null) => void } | null;
  group: RefObject<HTMLDivElement | null>;
}

/** Empties the date and puts the cursor back in it, because the button goes away. */
export function DateClear({ state, group }: DateClearProps) {
  const strings = useStrings();
  if (!state?.value) return null;
  return (
    <Button
      slot={null}
      aria-label={strings.clearLabel}
      className="ct-field__date-clear"
      onPress={() => {
        state.setValue(null);
        group.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus();
      }}
    >
      <X size={14} aria-hidden="true" />
    </Button>
  );
}
