import {
  Select as RACSelect,
  type SelectProps as RACSelectProps,
  SelectValue,
  Button,
  Label,
  Popover,
  ListBox,
  ListBoxItem,
  type ListBoxItemProps,
  FieldError,
  Text,
  composeRenderProps,
} from "react-aria-components";
import { useScopeAttrs } from "../../provider/ui-provider";
import type { ReactNode } from "react";

export interface SelectProps<T extends object> extends RACSelectProps<T> {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Select<T extends object>({
  label,
  description,
  errorMessage,
  placeholder = "Select…",
  size = "md",
  className,
  children,
  ...props
}: SelectProps<T>) {
  const scopeAttrs = useScopeAttrs();

  return (
    <RACSelect
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-field", "ct-field--select", cls].filter(Boolean).join(" "),
      )}
      data-size={size}
    >
      {label && <Label className="ct-field__label">{label}</Label>}
      <Button className="ct-field__trigger">
        <SelectValue className="ct-field__trigger-value">
          {({ isPlaceholder, selectedText }) =>
            isPlaceholder ? (
              <span className="ct-field__placeholder">{placeholder}</span>
            ) : (
              selectedText
            )
          }
        </SelectValue>
        <svg className="ct-field__chevron" viewBox="0 0 12 8" aria-hidden="true" focusable="false">
          <polyline points="1,1 6,7 11,1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Button>
      {description && (
        <Text slot="description" className="ct-field__description">
          {description}
        </Text>
      )}
      <FieldError className="ct-field__error">{errorMessage}</FieldError>
      <Popover
        {...scopeAttrs}
        className="ct-menu"
      >
        <ListBox className="ct-menu__list">
          {children}
        </ListBox>
      </Popover>
    </RACSelect>
  );
}

// ── SelectItem ────────────────────────────────────────────────────────────────

export interface SelectItemProps extends ListBoxItemProps {
  children: ReactNode;
}

export function SelectItem({ className, ...props }: SelectItemProps) {
  return (
    <ListBoxItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-menu__item", cls].filter(Boolean).join(" "),
      )}
    />
  );
}
