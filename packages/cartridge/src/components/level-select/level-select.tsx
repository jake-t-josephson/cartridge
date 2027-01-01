import { useStrings } from "../../provider/ui-provider";
import type { ActionTone } from "../../vocabulary";
import { ListBoxItem } from "../list-box";
import { Select, type SelectProps } from "../select";

/** How much an agent may do alone: nothing, after a yes, or at once */
export type AgentLevel = "never" | "ask" | "alone";

export interface LevelSelectProps extends Omit<
  SelectProps<object>,
  | "children"
  | "items"
  | "dependencies"
  | "selectionMode"
  | "placeholder"
  | "value"
  | "defaultValue"
  | "onChange"
> {
  /** The level now. Keep `never` for what people haven't chosen yet. */
  value?: AgentLevel;
  /** The level at first, `never` when you leave it out */
  defaultValue?: AgentLevel;
  /** Hears the level that was picked. Save it on your server, which has to check it. */
  onChange?: (level: AgentLevel) => void;
  /** `danger` when it can't be taken back. An agent then always has to ask. */
  tone?: ActionTone;
}

/**
 * How much an agent may do of one action: never, ask first, or by itself. Put one for each action
 * in `FieldRows`, with the action as its `label`. Check the level on your server too. What waits
 * for a yes goes in `ApprovalList`.
 *
 * @example
 * <FieldRows>
 *   <LevelSelect label="Finish a chore" defaultValue="ask" onChange={(level) => console.log(level)} />
 *   <LevelSelect label="Delete a list" tone="danger" />
 * </FieldRows>
 */
export function LevelSelect({
  value,
  defaultValue = "never",
  onChange,
  tone,
  ...props
}: LevelSelectProps) {
  const strings = useStrings();
  const levels: { id: AgentLevel; label: string }[] = [
    { id: "never", label: strings.neverLabel },
    { id: "ask", label: strings.askLabel },
    { id: "alone", label: strings.aloneLabel },
  ];
  const allowed = (level: AgentLevel) =>
    tone === "danger" && level === "alone" ? "ask" : level;
  return (
    <Select
      {...props}
      items={levels.filter(({ id }) => allowed(id) === id)}
      value={value && allowed(value)}
      defaultValue={allowed(defaultValue)}
      onChange={(id) => onChange?.(id as AgentLevel)}
    >
      {({ id, label }) => <ListBoxItem id={id}>{label}</ListBoxItem>}
    </Select>
  );
}
