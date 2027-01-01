import {
  ColorSwatch,
  ColorSwatchPicker as RACColorSwatchPicker,
  ColorSwatchPickerItem,
  type ColorSwatchPickerProps as RACColorSwatchPickerProps,
  parseColor,
} from "react-aria-components";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefAttributes,
} from "react";
import { Check } from "lucide-react";
import { cx } from "../../utils/cx";

export interface ColorSwatchPickerProps
  extends
    Omit<
      RACColorSwatchPickerProps,
      | "children"
      | "className"
      | "style"
      | "value"
      | "defaultValue"
      | "onChange"
      | "layout"
    >,
    RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Help text under the field */
  description?: ReactNode;
  /** Its name in a form, which gets the hex you passed in */
  name?: string;
  /** The choices, as hex. Each is read out by name, such as "dark blue". */
  colors: string[];
  /** Choices already taken, as hex */
  disabledColors?: string[];
  /** What is picked, or null for nothing. Update it in `onChange`. */
  value?: string | null;
  /** What is picked at first, when you don't hold `value` yourself */
  defaultValue?: string;
  /** Gives the hex you passed in */
  onChange?: (color: string) => void;
  className?: string;
  style?: CSSProperties;
}

const NOTHING = "#00000000";
const same = (a: string, b: string) =>
  parseColor(a).toString("hex") === parseColor(b).toString("hex");

/**
 * Pick one colour from a set you choose, such as a tag's colour.
 *
 * @example
 * <ColorSwatchPicker
 *   label="Tag colour"
 *   colors={["#2563EB", "#059669", "#DC2626"]}
 *   defaultValue="#2563EB"
 *   onChange={(color) => console.log(color)}
 * />
 */
export function ColorSwatchPicker({
  label,
  description,
  name,
  colors,
  disabledColors = [],
  value,
  defaultValue,
  onChange,
  className,
  style,
  ref,
  ...props
}: ColorSwatchPickerProps) {
  const labelId = useId();
  const helpId = useId();
  const [own, setOwn] = useState(defaultValue);
  const picked = value === undefined ? own : value;
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = input.current?.form;
    const reset = () => setOwn(defaultValue);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);
  return (
    <div ref={ref} style={style} className={cx("ct-swatches", className)}>
      {label && (
        <span id={labelId} className="ct-field__label">
          {label}
        </span>
      )}
      <RACColorSwatchPicker
        {...(label && { "aria-labelledby": labelId })}
        {...(description && { "aria-describedby": helpId })}
        {...props}
        value={picked ?? NOTHING}
        onChange={(color) => {
          const hex = color.toString("hex");
          const next = colors.find((c) => same(c, hex)) ?? hex;
          setOwn(next);
          onChange?.(next);
        }}
        className="ct-swatches__list"
      >
        {colors.map((color) => (
          <ColorSwatchPickerItem
            key={color}
            color={color}
            isDisabled={disabledColors.some((c) => same(c, color))}
            className="ct-swatches__item"
          >
            <ColorSwatch className="ct-swatches__color" />
            <Check
              className="ct-swatches__check"
              size={14}
              strokeWidth={3}
              aria-hidden="true"
            />
          </ColorSwatchPickerItem>
        ))}
      </RACColorSwatchPicker>
      {name && <input ref={input} type="hidden" name={name} value={picked ?? ""} />}
      {description && (
        <span id={helpId} className="ct-field__description">
          {description}
        </span>
      )}
    </div>
  );
}
