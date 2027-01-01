import { Star } from "lucide-react";
import { useState, type RefAttributes } from "react";
import {
  Radio,
  RadioGroup,
  type RadioGroupProps,
  composeRenderProps,
} from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import type { Size } from "../../vocabulary";
import { FieldHelp, FieldLabel, type FieldProps } from "../field/field";

export interface RatingFieldProps
  extends
    Omit<RadioGroupProps, "value" | "defaultValue" | "onChange" | "orientation">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
  /** How many stars, or null for none yet */
  value?: number | null;
  /** How many stars at first */
  defaultValue?: number | null;
  /** Gets the number of stars, or null when someone takes them away */
  onChange?: (value: number | null) => void;
  /** How many stars there are */
  maxValue?: number;
  /** Having no stars is fine: pressing the last one again takes them away */
  allowsEmpty?: boolean;
  /** How big the stars are */
  size?: Size;
}

const STAR = { sm: 16, md: 24, lg: 32 };

/**
 * A number of stars, such as for a film or a meal. Show one without changing it with
 * `isReadOnly`. For an exact score use `NumberField`.
 *
 * @example
 * <RatingField label="Your rating" defaultValue={4} allowsEmpty onChange={(stars) => console.log(stars)} />
 *
 * @example
 * <RatingField aria-label="Rating" value={3} isReadOnly size="sm" />
 */
export function RatingField({
  label,
  description,
  errorMessage,
  value,
  defaultValue = null,
  onChange,
  maxValue = 5,
  allowsEmpty = false,
  size = "md",
  className,
  ...props
}: RatingFieldProps) {
  const strings = useStrings();
  const [own, setOwn] = useState(defaultValue);
  const stars = value === undefined ? own : value;
  const change = (next: number | null) => {
    setOwn(next);
    onChange?.(next);
  };
  const canEmpty = allowsEmpty && !props.isReadOnly && !props.isDisabled;

  return (
    <RadioGroup
      {...props}
      orientation="horizontal"
      value={stars === null ? null : String(stars)}
      onChange={(next) => change(Number(next))}
      className={composeRenderProps(className, (cls) =>
        cx("ct-field", "ct-rating-field", cls),
      )}
      data-size={size}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="ct-rating-field__stars">
        {Array.from({ length: maxValue }, (_, i) => i + 1).map((n) => (
          <Radio
            key={n}
            value={String(n)}
            className="ct-rating-field__star"
            aria-label={`${n} ${n === 1 ? strings.starLabel : strings.starsLabel}`}
            data-filled={(stars !== null && n <= stars) || undefined}
            onClick={canEmpty && n === stars ? () => change(null) : undefined}
          >
            <Star size={STAR[size]} aria-hidden="true" />
          </Radio>
        ))}
      </div>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </RadioGroup>
  );
}
