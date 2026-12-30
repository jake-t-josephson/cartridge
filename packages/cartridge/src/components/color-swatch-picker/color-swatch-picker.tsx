import {
  ColorSwatch,
  ColorSwatchPicker as RACColorSwatchPicker,
  ColorSwatchPickerItem,
  type ColorSwatchPickerProps as RACColorSwatchPickerProps,
} from "react-aria-components";
import { useId, type ReactNode, type RefAttributes } from "react";
import { Check } from "lucide-react";
import { cx } from "../../utils/cx";

export interface ColorSwatchPickerProps
  extends
    Omit<
      RACColorSwatchPickerProps,
      "children" | "className" | "value" | "defaultValue" | "onChange" | "layout"
    >,
    RefAttributes<HTMLDivElement> {
  /** Visible name. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** The choices, as hex. Each is read out by name, such as "dark blue". */
  colors: string[];
  /** Choices already taken, as hex */
  disabledColors?: string[];
  /** What is picked. Update it in `onChange`. */
  value?: string;
  /** What is picked at first, when you don't hold `value` yourself */
  defaultValue?: string;
  /** Gives the hex you passed in */
  onChange?: (color: string) => void;
  className?: string;
}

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
  colors,
  disabledColors = [],
  value,
  onChange,
  className,
  ...props
}: ColorSwatchPickerProps) {
  const labelId = useId();
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  return (
    <div className={cx("ct-swatches", className)}>
      {label && (
        <span id={labelId} className="ct-field__label">
          {label}
        </span>
      )}
      <RACColorSwatchPicker
        {...(label && { "aria-labelledby": labelId })}
        {...props}
        {...(value !== undefined && { value })}
        onChange={(color) => {
          const picked = color.toString("hex");
          onChange?.(colors.find((c) => same(c, picked)) ?? picked);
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
    </div>
  );
}
