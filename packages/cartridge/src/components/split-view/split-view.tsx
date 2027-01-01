import {
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { useLocale } from "react-aria-components";
import { hasModifier } from "../../utils/has-modifier";
import { cx } from "../../utils/cx";

export interface SplitViewProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> {
  /** What the line between the parts changes, such as "Width of the list". For screen readers. */
  "aria-label": string;
  /** Two parts, the first one at the start */
  children: readonly [ReactNode, ReactNode];
  /** How much of the room the first part takes, from 0 to 100 */
  value?: number;
  /** How much it takes at first, and again after a double press on the line */
  defaultValue?: number;
  /** Runs while the line moves */
  onChange?: (value: number) => void;
  /** Runs once it stops, such as to remember it */
  onChangeEnd?: (value: number) => void;
  /** The least the first part takes */
  minValue?: number;
  /** The most the first part takes */
  maxValue?: number;
  /** Beside each other, or `vertical` for one above the other. That needs a height around it. */
  orientation?: "horizontal" | "vertical";
  /** The only part a phone shows, such as `end` once something in the list is open. Without it they stand under each other. */
  phonePart?: "start" | "end";
}

const STEP = 2;

/**
 * Two parts with a line between them that people drag, such as a page and its notes. The arrow
 * keys move the line too. Right inside a `Page` it is as tall as the screen and each part scrolls
 * by itself, for a list beside what you read from it. On a phone the parts stand under each other,
 * without a line, or only the `phonePart` shows. Give people a way back from it. For parts of a fixed size use `Grid`; for one item opened beside its list use
 * `SidePanel`.
 *
 * @example
 * <SplitView aria-label="Width of the page" defaultValue={60} onChangeEnd={(value) => console.log(value)}>
 *   <Text>The page</Text>
 *   <Text>Its notes</Text>
 * </SplitView>
 */
export function SplitView({
  "aria-label": label,
  children: [first, second],
  value,
  defaultValue = 50,
  onChange,
  onChangeEnd,
  minValue = 20,
  maxValue = 80,
  orientation = "horizontal",
  phonePart,
  className,
  style,
  ref,
  ...props
}: SplitViewProps) {
  const [own, setOwn] = useState(defaultValue);
  const firstId = useId();
  const { direction } = useLocale();
  const dragged = useRef<number>(null);
  const start = useRef(0);
  const isVertical = orientation === "vertical";
  const isMirrored = !isVertical && direction === "rtl";
  const limit = (next: number) => Math.min(maxValue, Math.max(minValue, next));
  const now = limit(value ?? own);

  const change = (wanted: number) => {
    const next = limit(wanted);
    if (next !== now) {
      setOwn(next);
      onChange?.(next);
    }
    return next;
  };

  const settle = (wanted: number) => {
    const next = change(wanted);
    if (next !== now) onChangeEnd?.(next);
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragged.current === null) return;
    const box = event.currentTarget.parentElement!.getBoundingClientRect();
    const share = isVertical
      ? (event.clientY - box.top) / box.height
      : (event.clientX - box.left) / box.width;
    if (Number.isFinite(share))
      dragged.current = change(Math.round((isMirrored ? 1 - share : share) * 1000) / 10);
  };

  const drop = () => {
    if (dragged.current !== null && dragged.current !== start.current)
      onChangeEnd?.(dragged.current);
    dragged.current = null;
  };

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const ahead = isMirrored ? -STEP : STEP;
    const next = {
      [isVertical ? "ArrowDown" : "ArrowRight"]: now + ahead,
      [isVertical ? "ArrowUp" : "ArrowLeft"]: now - ahead,
      Home: minValue,
      End: maxValue,
    }[event.key];
    if (next === undefined || hasModifier(event)) return;
    event.preventDefault();
    settle(next);
  };

  return (
    <div
      {...props}
      ref={ref}
      className={cx("ct-split-view", className)}
      style={{ ...style, "--ct-split": `${now}%` } as CSSProperties}
      data-orientation={orientation}
      data-phone-part={phonePart}
    >
      <div id={firstId} className="ct-split-view__part">
        {first}
      </div>
      <div
        className="ct-split-view__line"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-controls={firstId}
        aria-orientation={orientation}
        aria-valuenow={Math.round(now)}
        aria-valuemin={minValue}
        aria-valuemax={maxValue}
        aria-valuetext={`${Math.round(now)}%`}
        onKeyDown={move}
        onDoubleClick={() => settle(defaultValue)}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          dragged.current = start.current = now;
        }}
        onPointerMove={drag}
        onPointerUp={drop}
        onPointerCancel={drop}
      />
      <div className="ct-split-view__part">{second}</div>
    </div>
  );
}
