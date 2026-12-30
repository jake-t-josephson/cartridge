import {
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
  Input,
  Button,
  ButtonContext,
  GroupContext,
  LabelContext,
  Provider,
  TextContext,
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
  /** How big it is */
  size?: Size;
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  /** Buttons inside the box at the end, such as one that opens the filters */
  actions?: ReactNode;
  /** The filters in use, inside the box before the text: a `TagGroup` that keeps one line */
  tags?: ReactNode;
}

function Extras({
  part,
  isDisabled,
  children,
}: {
  part: "tags" | "actions";
  isDisabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Provider
      values={[
        [ButtonContext, null],
        [GroupContext, null],
        [LabelContext, null],
        [TextContext, null],
      ]}
    >
      <div className={`ct-field__${part}`} inert={isDisabled}>
        {children}
      </div>
    </Provider>
  );
}

/**
 * Text that filters or searches, with a clear button. Escape clears it.
 *
 * @example
 * <SearchField label="Search" onChange={(text) => console.log(text)} />
 *
 * @example
 * <SearchField
 *   aria-label="Search transactions"
 *   placeholder="Search"
 *   tags={
 *     <TagGroup aria-label="Filters in use" isWrapped={false} onRemove={(ids) => console.log(ids)}>
 *       <Tag id="account">Checking</Tag>
 *     </TagGroup>
 *   }
 *   actions={<Button variant="ghost" size="sm">Filters</Button>}
 * />
 */
export function SearchField({
  label,
  description,
  errorMessage,
  size = "md",
  actions,
  tags,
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
      data-joined={!!(actions || tags) || undefined}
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
        {tags && (
          <Extras part="tags" isDisabled={props.isDisabled}>
            {tags}
          </Extras>
        )}
        <Input className="ct-field__input" />
        <Button aria-label={strings.clearLabel} className="ct-field__clear">
          <X size={14} aria-hidden="true" />
        </Button>
        {actions && (
          <Extras part="actions" isDisabled={props.isDisabled}>
            {actions}
          </Extras>
        )}
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RACSearchField>
  );
}
