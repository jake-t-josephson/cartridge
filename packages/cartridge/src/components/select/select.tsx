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
import { useState, type ReactNode, type RefAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { useScopeAttrs, useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ListSearch } from "../../utils/list-search";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";
import type { OwnedByPicks, PickMode, PickProps } from "../field/picks";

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
  /** Adds a search box on top of the list, with these words in it, such as "Search categories". Use it when there are more than about eight items. */
  searchLabel?: string;
}

function SelectSearch({ label, children }: { label: string; children: ReactNode }) {
  const [text, setText] = useState("");
  return (
    <ListSearch label={label} text={text} onTextChange={setText}>
      {children}
    </ListSearch>
  );
}

/**
 * Pick from a list. Read it with `value` and `onChange`, which use the item's `id`.
 * `selectionMode="multiple"` picks several and gives an array. A long list takes `searchLabel`; to type in the field itself use `ComboBox`; for actions use `Menu`.
 * An icon or swatch before an item's words also shows in the field.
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
 *
 * @example
 * <Select label="Category" searchLabel="Search categories" defaultValue="mortgage">
 *   <ListBoxItem id="home" textValue="Home"><ColorSwatch value="#2961ce" /> Home</ListBoxItem>
 *   <ListBoxItem id="mortgage" textValue="Home / Mortgage" isNested>Mortgage</ListBoxItem>
 * </Select>
 */
export function Select<T extends object, M extends PickMode = "single">({
  label,
  description,
  errorMessage,
  placeholder,
  size = "md",
  searchLabel,
  className,
  items,
  dependencies,
  children,
  ...props
}: SelectProps<T, M>) {
  const strings = useStrings();
  const scopeAttrs = useScopeAttrs();
  const isMultiple = props.selectionMode === "multiple";
  const list = (
    <ListBox
      items={items}
      dependencies={dependencies}
      renderEmptyState={() => <span className="ct-menu__empty">{strings.noMatches}</span>}
      className="ct-menu__list"
    >
      {children}
    </ListBox>
  );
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
          {({ isPlaceholder, selectedText, defaultChildren }) =>
            isPlaceholder ? (
              <span className="ct-field__placeholder">
                {placeholder ?? strings.selectPlaceholder}
              </span>
            ) : isMultiple ? (
              selectedText
            ) : (
              defaultChildren
            )
          }
        </SelectValue>
        <ChevronDown className="ct-field__chevron" aria-hidden="true" />
      </Button>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-menu">
        {searchLabel ? <SelectSearch label={searchLabel}>{list}</SelectSearch> : list}
      </Popover>
    </RACSelect>
  );
}
