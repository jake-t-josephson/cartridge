import {
  Button,
  ButtonContext,
  ComboBox as RACComboBox,
  ComboBoxValue,
  LabelContext,
  Provider,
  TextContext,
  type ComboBoxProps as RACComboBoxProps,
  Input,
  ListBox,
  type ListBoxProps,
  Popover,
  composeRenderProps,
} from "react-aria-components";
import { useContext, type RefAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { StringsContext, useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";
import type { OwnedByPicks, PickMode, PickProps } from "../field/picks";
import { Tag, TagGroup } from "../tag";

export interface ComboBoxProps<T extends object, M extends PickMode = "single">
  extends
    Omit<RACComboBoxProps<T, M>, "children" | OwnedByPicks>,
    PickProps<M>,
    FieldProps,
    Pick<ListBoxProps<T>, "children" | "dependencies">,
    RefAttributes<HTMLDivElement> {
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  /** How big it is */
  size?: Size;
}

function PickedTags() {
  const { pickedLabel } = useContext(StringsContext);
  return (
    <ComboBoxValue className="ct-field__tags">
      {({ state }) =>
        state.selectedItems.length > 0 && (
          <Provider
            values={[
              [ButtonContext, null],
              [LabelContext, null],
              [TextContext, null],
            ]}
          >
            <TagGroup
              aria-label={pickedLabel}
              onRemove={(ids) => {
                if (Array.isArray(state.value))
                  state.setValue(state.value.filter((id) => !ids.has(id)));
              }}
            >
              {state.selectedItems.map(({ key, textValue }) => (
                <Tag key={key} id={key}>
                  {textValue}
                </Tag>
              ))}
            </TagGroup>
          </Provider>
        )
      }
    </ComboBoxValue>
  );
}

/**
 * Pick from a long list by typing to filter it. Pass `defaultItems` to have it filter for
 * you, or `items` to filter yourself. `selectionMode="multiple"` picks several, shown as tags,
 * and gives an array. For a handful of options use `Select`.
 *
 * @example
 * <ComboBox label="Merchant" defaultItems={[{ id: "1", name: "Coffee Bar" }]}>
 *   {(merchant) => <ListBoxItem>{merchant.name}</ListBoxItem>}
 * </ComboBox>
 *
 * @example
 * <ComboBox
 *   label="Merchants"
 *   selectionMode="multiple"
 *   defaultValue={["1"]}
 *   defaultItems={[{ id: "1", name: "Coffee Bar" }, { id: "2", name: "Book Store" }]}
 *   onChange={(ids) => console.log(ids)}
 * >
 *   {(merchant) => <ListBoxItem>{merchant.name}</ListBoxItem>}
 * </ComboBox>
 */
export function ComboBox<T extends object, M extends PickMode = "single">({
  label,
  description,
  errorMessage,
  placeholder,
  size = "md",
  className,
  dependencies,
  children,
  ...props
}: ComboBoxProps<T, M>) {
  const scopeAttrs = useScopeAttrs();
  return (
    <RACComboBox
      {...(props as RACComboBoxProps<T, M>)}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--combo", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="ct-field__group">
        <div className="ct-field__entry">
          {props.selectionMode === "multiple" && <PickedTags />}
          <Input className="ct-field__input" placeholder={placeholder} />
        </div>
        <Button className="ct-field__combo-btn">
          <ChevronDown className="ct-field__chevron" aria-hidden="true" />
        </Button>
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-menu">
        <ListBox dependencies={dependencies} className="ct-menu__list">
          {children}
        </ListBox>
      </Popover>
    </RACComboBox>
  );
}
