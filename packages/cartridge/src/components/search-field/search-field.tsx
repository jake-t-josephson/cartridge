import {
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
  Input,
  Button,
  composeRenderProps,
} from "react-aria-components";
import { X } from "lucide-react";
import { useContext, type RefAttributes } from "react";
import { StringsContext } from "../../provider/ui-provider";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface SearchFieldProps
  extends RACSearchFieldProps, FieldProps, RefAttributes<HTMLDivElement> {
  size?: Size;
  placeholder?: string;
}

/**
 * Text that filters or searches, with a clear button. Escape clears it.
 *
 * @example
 * <SearchField label="Search" onChange={(text) => console.log(text)} />
 */
export function SearchField({
  label,
  description,
  errorMessage,
  size = "md",
  className,
  ...props
}: SearchFieldProps) {
  const strings = useContext(StringsContext);

  return (
    <RACSearchField
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--search", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="ct-field__inner">
        <svg
          className="ct-field__search-icon"
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
        >
          <circle
            cx="6.5"
            cy="6.5"
            r="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line
            x1="10"
            y1="10"
            x2="14"
            y2="14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <Input className="ct-field__input" />
        <Button aria-label={strings.clearLabel} className="ct-field__clear">
          <X size={14} aria-hidden="true" />
        </Button>
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACSearchField>
  );
}
