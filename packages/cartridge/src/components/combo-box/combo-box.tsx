import {
  ComboBox as RACComboBox,
  type ComboBoxProps as RACComboBoxProps,
  Input,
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

export interface ComboBoxProps<T extends object> extends RACComboBoxProps<T> {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function ComboBox<T extends object>({
  label,
  description,
  errorMessage,
  placeholder,
  size = "md",
  className,
  children,
  ...props
}: ComboBoxProps<T>) {
  const scopeAttrs = useScopeAttrs();

  return (
    <RACComboBox
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-field", "ct-field--combo", cls].filter(Boolean).join(" "),
      )}
      data-size={size}
    >
      {label && <Label className="ct-field__label">{label}</Label>}
      <div className="ct-field__group">
        <Input className="ct-field__input" placeholder={placeholder} />
        <Button className="ct-field__combo-btn">
          <svg viewBox="0 0 12 8" aria-hidden="true" focusable="false" className="ct-field__chevron">
            <polyline points="1,1 6,7 11,1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
      </div>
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
    </RACComboBox>
  );
}

// ── ComboBoxItem ──────────────────────────────────────────────────────────────

export interface ComboBoxItemProps extends ListBoxItemProps {
  children: ReactNode;
}

export function ComboBoxItem({ className, ...props }: ComboBoxItemProps) {
  return (
    <ListBoxItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        ["ct-menu__item", cls].filter(Boolean).join(" "),
      )}
    />
  );
}
