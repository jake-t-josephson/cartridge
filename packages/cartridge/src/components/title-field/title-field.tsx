import {
  TextArea,
  TextField,
  type TextFieldProps,
  composeRenderProps,
} from "react-aria-components";
import { useState, type ReactNode, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { FieldHelp } from "../field/field";
import type { Size } from "../../vocabulary";

export interface TitleFieldProps
  extends
    Omit<TextFieldProps, "type" | "pattern" | "children">,
    RefAttributes<HTMLDivElement> {
  /** What it names, such as "Title". For screen readers. */
  "aria-label": string;
  /**
   * `lg` for a page that is mostly writing, `md` for one thing with its details, `sm` in a dialog
   * @default "lg"
   */
  size?: Size;
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  /** Help text under it */
  description?: ReactNode;
  /** What to fix. Shown only while the field is invalid, so set `isInvalid` too. */
  errorMessage?: ReactNode;
  /** Runs on Enter, such as to go on to the text under it. A title is always one line of text. */
  onSubmit?: () => void;
}

/**
 * A page's own title, changed in place: it looks like a heading, without a box, and long ones
 * continue on the next line. For any other text use `TextField`. Don't give the `Page` a
 * `title` too.
 *
 * @example
 * <TitleField aria-label="Title" placeholder="Untitled" defaultValue="Weekend plans" onChange={(text) => console.log(text)} />
 */
export function TitleField({
  size = "lg",
  placeholder,
  description,
  errorMessage,
  className,
  value,
  defaultValue = "",
  onChange,
  onSubmit,
  ...props
}: TitleFieldProps) {
  const [own, setOwn] = useState(defaultValue);
  return (
    <TextField
      {...props}
      value={value ?? own}
      defaultValue={defaultValue}
      onChange={(text) => {
        const line = text.replace(/\s*\n\s*/g, " ");
        setOwn(line);
        onChange?.(line);
      }}
      className={composeRenderProps(className, (cls) => cx("ct-title-field", cls))}
      data-size={size}
    >
      <TextArea
        className="ct-title-field__text"
        rows={1}
        placeholder={placeholder}
        enterKeyHint="done"
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          if (onSubmit) onSubmit();
          else event.currentTarget.blur();
        }}
      />
      <FieldHelp description={description} errorMessage={errorMessage} />
    </TextField>
  );
}
