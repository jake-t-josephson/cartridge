import {
  Button,
  ButtonContext,
  ComboBox as RACComboBox,
  ComboBoxValue,
  Group,
  type Key,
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
import { useRef, useState, type RefAttributes } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { useStrings, useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { Rows } from "../../utils/long-list";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";
import type { OwnedByPicks, PickMode, PickProps } from "../field/picks";
import { ListBoxItem } from "../list-box";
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
  /** Offers to make what was typed when it isn't there yet, such as a new tag. Gives you the words, trimmed: add it to the items, and to the `value`. */
  onCreate?: (name: string) => void;
}

const CREATE = "ct-create";

function PickedTags({
  isDisabled,
  isReadOnly,
}: {
  isDisabled?: boolean;
  isReadOnly?: boolean;
}) {
  const { pickedLabel } = useStrings();
  const words = useRef(new Map<Key, string>());
  return (
    <ComboBoxValue className="ct-field__tags">
      {({ state }) => {
        for (const { key, textValue } of state.selectedItems)
          words.current.set(key, textValue);
        const picked = [state.value ?? []].flat().filter((key) => words.current.has(key));
        return (
          picked.length > 0 && (
            <Provider
              values={[
                [ButtonContext, null],
                [LabelContext, null],
                [TextContext, null],
              ]}
            >
              <TagGroup
                aria-label={pickedLabel}
                disabledKeys={isDisabled ? picked : undefined}
                onRemove={
                  isDisabled || isReadOnly
                    ? undefined
                    : (ids) => {
                        if (Array.isArray(state.value))
                          state.setValue(
                            (state.value as Key[]).filter((id) => !ids.has(id)),
                          );
                      }
                }
              >
                {picked.map((key) => (
                  <Tag key={key} id={key}>
                    {words.current.get(key)}
                  </Tag>
                ))}
              </TagGroup>
            </Provider>
          )
        );
      }}
    </ComboBoxValue>
  );
}

/**
 * Pick from a long list by typing to filter it. Pass `defaultItems` to have it filter for
 * you, or `items` to filter yourself. `selectionMode="multiple"` picks several, shown as tags,
 * and gives an array. For tags people make up themselves, add `onCreate`. For a handful of options use `Select`.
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
 *
 * @example
 * <ComboBox
 *   label="Tags"
 *   selectionMode="multiple"
 *   defaultItems={[{ id: "trip", name: "Trip" }]}
 *   onCreate={(name) => console.log("add", name)}
 * >
 *   {(tag) => <ListBoxItem>{tag.name}</ListBoxItem>}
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
  onCreate,
  ...props
}: ComboBoxProps<T, M>) {
  const scopeAttrs = useScopeAttrs();
  const { noMatches, createLabel } = useStrings();
  const [own, setOwn] = useState(props.defaultInputValue ?? "");
  const typed = props.inputValue ?? own;
  const name = typed.trim();
  const type = (text: string) => {
    setOwn(text);
    props.onInputChange?.(text);
  };
  const isMultiple = props.selectionMode === "multiple";
  return (
    <RACComboBox
      allowsEmptyCollection={!props.allowsCustomValue}
      {...(props as RACComboBoxProps<T, M>)}
      {...(onCreate && { onInputChange: type, ...(isMultiple && { inputValue: typed }) })}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-field--combo", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <Group className="ct-field__group">
        <div className="ct-field__entry">
          {isMultiple && (
            <PickedTags isDisabled={props.isDisabled} isReadOnly={props.isReadOnly} />
          )}
          <Input className="ct-field__input" placeholder={placeholder} />
        </div>
        <Button className="ct-field__combo-btn">
          <ChevronDown className="ct-field__chevron" aria-hidden="true" />
        </Button>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover {...scopeAttrs} className="ct-menu">
        <ListBox
          renderEmptyState={() => <span className="ct-menu__empty">{noMatches}</span>}
          className="ct-menu__list"
        >
          <Rows items={props.items ?? props.defaultItems} dependencies={dependencies}>
            {children}
          </Rows>
          {onCreate && name && (
            <ListBoxItem
              id={CREATE}
              textValue={typed}
              onAction={() => {
                type("");
                queueMicrotask(() => onCreate(name));
              }}
            >
              <span className="ct-menu__create">
                <Plus size={14} aria-hidden="true" />
                {`${createLabel} “${name}”`}
              </span>
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </RACComboBox>
  );
}
