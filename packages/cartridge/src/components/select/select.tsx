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
import type { OwnedByPicks, PickMode, PickProps } from "../field/picks";
import { useStrings } from "../../provider/ui-provider";

export interface SelectProps<T extends object, M extends PickMode = "single">
  extends
    Omit<RACSelectProps<T, M>, "children" | OwnedByPicks>,
    PickProps<M>,
    FieldProps,
    Pick<ListBoxProps<T>, "items" | "children" | "dependencies">,
    RefAttributes<HTMLDivElement> {
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  /** How big it is */
  size?: Size;
}

/**
 * Pick from a short list. Read it with `value` and `onChange`, which use the item's `id`.
 * `selectionMode="multiple"` picks several and gives an array. When people need to search the list use `ComboBox`; for actions use `Menu`.
 *
 * @example
 * <Select label="Account" items={[{ id: "a", name: "Checking" }]} onChange={(id) => console.log(id)}>
 *   {(account) => <ListBoxItem>{account.name}</ListBoxItem>}
 * </Select>
 *
 * @example
 * <Select label="Accounts" selectionMode="multiple" defaultValue={["a"]} onChange={(ids) => console.log(ids)}>
 *   <ListBoxItem id="a">Checking</ListBoxItem>
 *   <ListBoxItem id="b">Savings</ListBoxItem>
 * </Select>
 */
export function Select<T extends object, M extends PickMode = "single">({
  label,
  description,
  errorMessage,
  placeholder,
  size = "md",
  className,
  items,
  dependencies,
  children,
  ...props
}: SelectProps<T, M>) {
  const strings = useStrings();
  const scopeAttrs = useScopeAttrs();
  return (
    <RACSelect
      {...(props as RACSelectProps<T, M>)}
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
              <span className="ct-field__placeholder">
                {placeholder ?? strings.selectPlaceholder}
              </span>
            ) : (
              selectedText
            )
          }
        </SelectValue>
        <ChevronDown className="ct-field__chevron" aria-hidden="true" />
      </Button>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-menu">
        <ListBox items={items} dependencies={dependencies} className="ct-menu__list">
          {children}
        </ListBox>
      </Popover>
    </RACSelect>
  );
}
