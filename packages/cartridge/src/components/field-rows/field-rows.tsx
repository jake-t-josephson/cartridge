import { useId, useMemo, type ComponentProps, type ReactNode } from "react";
import { ToggleButtonGroupContext } from "react-aria-components";
import { cx } from "../../utils/cx";

export interface FieldRowsProps extends ComponentProps<"div"> {}

/**
 * A long form as rows with lines between them instead of a box around every field: the label on
 * the left, the value on the right. Every field, `Switch` and `Checkbox` inside becomes a row by
 * itself. Use it from about four fields, such as the details of an event. A short form, such as
 * signing in, keeps its boxes in a `Stack`.
 *
 * A `TitleField` can start it when the name matters most. Use `Switch` for what is on or
 * off. Put the buttons after it, not in it.
 *
 * @example
 * <FieldRows>
 *   <TitleField aria-label="Name" size="md" defaultValue="Piano lesson" />
 *   <DatePicker label="Day" />
 *   <Switch>All day</Switch>
 *   <TextField label="Place" />
 *   <FieldRow label="Who">
 *     <ToggleGroup defaultValue="both">
 *       <ToggleButton id="me">Me</ToggleButton>
 *       <ToggleButton id="both">Both</ToggleButton>
 *     </ToggleGroup>
 *   </FieldRow>
 * </FieldRows>
 */
export function FieldRows({ className, ...props }: FieldRowsProps) {
  return <div {...props} className={cx("ct-field-rows", className)} />;
}

export interface FieldRowProps extends ComponentProps<"div"> {
  /** What the row is about. It names the group, and a `ToggleGroup` inside. */
  label: ReactNode;
  /** Help text under the row */
  description?: ReactNode;
}

/**
 * One row of `FieldRows` for what has no `label` of its own, such as a `ToggleGroup`, or for
 * several controls that belong together. Its label is on top. Fields don't need it.
 *
 * @example
 * <FieldRows>
 *   <FieldRow label="Notifications" description="They come from Google Calendar">
 *     <ToggleGroup defaultValue="usual">
 *       <ToggleButton id="usual">Usual</ToggleButton>
 *       <ToggleButton id="none">None</ToggleButton>
 *     </ToggleGroup>
 *   </FieldRow>
 * </FieldRows>
 */
export function FieldRow({
  label,
  description,
  className,
  children,
  ...props
}: FieldRowProps) {
  const id = useId();
  const hasHelp = !!description;
  const names = useMemo(
    () => ({
      "aria-labelledby": `${id}-label`,
      ...(hasHelp && { "aria-describedby": `${id}-help` }),
    }),
    [id, hasHelp],
  );
  return (
    <div role="group" {...names} {...props} className={cx("ct-field-row", className)}>
      <span id={`${id}-label`} className="ct-field__label">
        {label}
      </span>
      <ToggleButtonGroupContext value={names}>{children}</ToggleButtonGroupContext>
      {description && (
        <span id={`${id}-help`} className="ct-field__description">
          {description}
        </span>
      )}
    </div>
  );
}
