import {
  Button,
  ComboBox as RACComboBox,
  type ComboBoxProps as RACComboBoxProps,
  Input,
  ListBox,
  type ListBoxProps,
  Popover,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface ComboBoxProps<T extends object>
  extends
    Omit<RACComboBoxProps<T>, "children">,
    FieldProps,
    Pick<ListBoxProps<T>, "children">,
    RefAttributes<HTMLDivElement> {
  placeholder?: string;
  size?: Size;
}

/**
 * Pick from a long list by typing to filter it. Pass `defaultItems` to have it filter for
 * you, or `items` to filter yourself. For a handful of options use `Select`.
 *
 * @example
 * <ComboBox label="Merchant" defaultItems={[{ id: "1", name: "Coffee Bar" }]}>
 *   {(merchant) => <ListBoxItem>{merchant.name}</ListBoxItem>}
 * </ComboBox>
 */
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
        cx("ct-field", "ct-field--combo", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="ct-field__group">
        <Input className="ct-field__input" placeholder={placeholder} />
        <Button className="ct-field__combo-btn">
          <ChevronDown className="ct-field__chevron" aria-hidden="true" />
        </Button>
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-menu">
        <ListBox className="ct-menu__list">{children}</ListBox>
      </Popover>
    </RACComboBox>
  );
}
