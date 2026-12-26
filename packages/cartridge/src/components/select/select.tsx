import {
  Button,
  ListBox,
  type ListBoxProps,
  Popover,
  Select as RACSelect,
  type SelectProps as RACSelectProps,
  SelectValue,
  composeRenderProps,
} from "react-aria-components";
import type { RefAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface SelectProps<T extends object>
  extends
    Omit<RACSelectProps<T>, "children">,
    FieldProps,
    Pick<ListBoxProps<T>, "items" | "children">,
    RefAttributes<HTMLDivElement> {
  placeholder?: string;
  size?: Size;
}

/**
 * Pick one value from a short list. Read it with `value` and `onChange`, which use the
 * item's `id`. When people need to search the list use `ComboBox`; for actions use `Menu`.
 *
 * @example
 * <Select label="Account" items={[{ id: "a", name: "Checking" }]} onChange={(id) => console.log(id)}>
 *   {(account) => <ListBoxItem>{account.name}</ListBoxItem>}
 * </Select>
 */
export function Select<T extends object>({
  label,
  description,
  errorMessage,
  placeholder = "Select…",
  size = "md",
  className,
  items,
  children,
  ...props
}: SelectProps<T>) {
  const scopeAttrs = useScopeAttrs();
  return (
    <RACSelect
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--select", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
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
        <ChevronDown className="ct-field__chevron" aria-hidden="true" />
      </Button>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-menu">
        <ListBox items={items} className="ct-menu__list">
          {children}
        </ListBox>
      </Popover>
    </RACSelect>
  );
}
