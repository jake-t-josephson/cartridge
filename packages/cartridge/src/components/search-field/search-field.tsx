import {
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
  Label,
  Input,
  Button,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import { X } from "lucide-react";
import { useContext } from "react";
import { StringsContext } from "../../provider/ui-provider";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface SearchFieldProps extends RACSearchFieldProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: "sm" | "md" | "lg";
  placeholder?: string;
}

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
      {label && <Label className="ct-field__label">{label}</Label>}
      <div className="ct-field__inner">
        <svg className="ct-field__search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <circle cx="6.5" cy="6.5" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <line x1="10" y1="10" x2="14" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <Input className="ct-field__input" />
        <Button aria-label={strings.clearLabel} className="ct-field__clear">
          <X size={14} aria-hidden="true" />
        </Button>
      </div>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
    </RACSearchField>
  );
}
