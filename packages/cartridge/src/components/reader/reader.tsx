import { useLocale } from "react-aria-components";
import {
  createContext,
  useContext,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ToggleButton, type Key } from "react-aria-components";
import { hasModifier } from "../../utils/has-modifier";
import { cx } from "../../utils/cx";
import { hasContent } from "../../utils/has-content";
import type { Size } from "../../vocabulary";

interface ReaderState {
  isPickable: boolean;
  picked: ReadonlySet<Key>;
  toggle: (key: Key) => void;
}

const ReaderContext = createContext<ReaderState>({
  isPickable: false,
  picked: new Set(),
  toggle: () => {},
});

export interface ReaderProps extends ComponentProps<"article"> {
  /** How big the words are. Let people choose it. */
  size?: Size;
  /** How many parts can be picked at once */
  selectionMode?: "none" | "single" | "multiple";
  /** The picked parts. Update them in `onSelectionChange`. */
  selectedKeys?: Iterable<Key>;
  /** The parts picked at first, when you don't hold `selectedKeys` yourself */
  defaultSelectedKeys?: Iterable<Key>;
  /** Runs with the `id`s of every picked part */
  onSelectionChange?: (keys: Set<Key>) => void;
  /** `ReaderBlock`s */
  children: ReactNode;
}

const labels = (from: HTMLElement) => [
  ...from.querySelectorAll<HTMLElement>(".ct-reader__label[data-rac]"),
];

/**
 * Long text to read in small parts that can be picked, such as the verses of a chapter or the
 * sentences of a transcript. Pressing the words picks a part, and so does its `label` with the
 * keyboard, where the arrow keys go from one to the next. Show what can be done with the picked
 * parts in an `ActionBar`. For text without parts use `Markdown`.
 *
 * @example
 * <Reader aria-label="Chapter 1" selectionMode="multiple" defaultSelectedKeys={["1"]}>
 *   <ReaderBlock title="The harbor">
 *     <ReaderPart id="1" label="1">The boats left before the sun was up.</ReaderPart>
 *     <ReaderPart id="2" label="2" color="var(--ct-chart-3)">Nobody waved.</ReaderPart>
 *   </ReaderBlock>
 * </Reader>
 */
export function Reader({
  size = "md",
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  className,
  onFocus,
  onKeyDown,
  ref,
  ...props
}: ReaderProps) {
  const own = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => own.current!);
  const last = useRef<HTMLElement>(null);
  const lastLabel = useRef<string>(null);
  const { direction } = useLocale();
  const [ownKeys, setOwnKeys] = useState(() => new Set(defaultSelectedKeys));
  const picked = useMemo(
    () => (selectedKeys === undefined ? ownKeys : new Set(selectedKeys)),
    [selectedKeys, ownKeys],
  );
  const state = {
    isPickable: selectionMode !== "none",
    picked,
    toggle: (key: Key) => {
      const next = new Set(selectionMode === "multiple" ? picked : []);
      if (picked.has(key)) next.delete(key);
      else next.add(key);
      setOwnKeys(next);
      onSelectionChange?.(next);
    },
  };

  useLayoutEffect(() => {
    const all = labels(own.current!);
    const stop =
      all.find((label) => label === last.current) ??
      all.find((label) => label.textContent === lastLabel.current) ??
      all[0];
    for (const label of all) label.tabIndex = label === stop ? 0 : -1;
  });

  const move = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    const all = labels(event.currentTarget);
    const at = all.indexOf(event.target as HTMLElement);
    const ahead = direction === "rtl" ? -1 : 1;
    const to = {
      ArrowRight: at + ahead,
      ArrowDown: at + 1,
      ArrowLeft: at - ahead,
      ArrowUp: at - 1,
      Home: 0,
      End: all.length - 1,
    }[event.key];
    if (event.defaultPrevented || hasModifier(event) || at < 0 || to === undefined)
      return;
    event.preventDefault();
    all[to]?.focus();
  };

  return (
    <ReaderContext value={state}>
      <article
        {...props}
        className={cx("ct-reader", className)}
        ref={own}
        data-size={size}
        onFocus={(event) => {
          onFocus?.(event);
          const all = labels(event.currentTarget);
          const focused = all.find((label) => label === event.target);
          if (!focused) return;
          last.current = focused;
          lastLabel.current = focused.textContent;
          for (const label of all) label.tabIndex = label === focused ? 0 : -1;
        }}
        onKeyDown={move}
      />
    </ReaderContext>
  );
}

export interface ReaderBlockProps extends Omit<ComponentProps<"div">, "title"> {
  /** A heading above the text */
  title?: ReactNode;
  /** A line under the title, or above the text without one */
  description?: ReactNode;
  /** How far the text is moved in, such as for a line of a poem. Lines that are moved in sit close together. */
  indent?: 0 | 1 | 2 | 3;
  /** Keeps space above a line that is moved in, such as where a new part of a poem starts */
  isSpaced?: boolean;
  /** Draws a line beside the block that is being read aloud. Give lines of a poem that belong together the same value. */
  isCurrent?: boolean;
  /** `ReaderPart`s, or plain words */
  children?: ReactNode;
}

/**
 * A paragraph in a `Reader`, or one line of a poem with `indent`.
 *
 * @example
 * <Reader aria-label="A poem">
 *   <ReaderBlock title="Evening" indent={1}>
 *     <ReaderPart id="1" label="1">The lamps come on,</ReaderPart>
 *   </ReaderBlock>
 *   <ReaderBlock indent={2}><ReaderPart id="1">one by one.</ReaderPart></ReaderBlock>
 * </Reader>
 */
export function ReaderBlock({
  title,
  description,
  indent = 0,
  isSpaced,
  isCurrent = false,
  className,
  children,
  ...props
}: ReaderBlockProps) {
  return (
    <div
      {...props}
      className={cx("ct-reader__block", className)}
      data-indent={indent || undefined}
      data-spaced={isSpaced || undefined}
      aria-current={isCurrent || undefined}
    >
      {hasContent(title) && <h2 className="ct-reader__title">{title}</h2>}
      {hasContent(description) && <p className="ct-reader__description">{description}</p>}
      {hasContent(children) && <p className="ct-reader__text">{children}</p>}
    </div>
  );
}

export interface ReaderPartProps extends Omit<ComponentProps<"span">, "id" | "color"> {
  /** What `selectedKeys` calls it. A part that goes on in the next block has the same one there. */
  id: Key;
  /** Its number or time, in front of the words. Leave it out where a part goes on in the next block. */
  label?: ReactNode;
  /** A small button or word after the text, such as one that opens a note */
  detail?: ReactNode;
  /** Marks the words, like a highlighter. A chart colour, such as `var(--ct-chart-3)`. */
  color?: string;
  /** The words */
  children: ReactNode;
}

/**
 * A part of a `ReaderBlock` that can be picked and highlighted, such as a verse.
 *
 * @example
 * <Reader aria-label="Interview" selectionMode="single">
 *   <ReaderBlock>
 *     <ReaderPart id="0:12" label="0:12" color="var(--ct-chart-8)">We started in a garage.</ReaderPart>
 *   </ReaderBlock>
 * </Reader>
 */
export function ReaderPart({
  id,
  label,
  detail,
  color,
  className,
  style,
  children,
  onClick,
  ...props
}: ReaderPartProps) {
  const { isPickable, picked, toggle } = useContext(ReaderContext);
  const isPicked = picked.has(id);
  const Words = color ? "mark" : "span";

  const [, first, rest] =
    typeof children === "string"
      ? /^(\S*)(.*)$/s.exec(children)!
      : [undefined, undefined, children];

  const press = (event: MouseEvent<HTMLSpanElement>) => {
    onClick?.(event);
    const isOnControl = (event.target as Element).closest("a, button");
    const isMarkingText = window.getSelection()?.type === "Range";
    if (!isPickable || event.defaultPrevented || isOnControl || isMarkingText) return;
    toggle(id);
  };

  return (
    <span
      role="presentation"
      {...props}
      className={cx("ct-reader__part", className)}
      style={color ? ({ ...style, "--ct-swatch": color } as CSSProperties) : style}
      data-selected={isPicked || undefined}
      data-pickable={isPickable || undefined}
      onClick={press}
    >
      <Words className="ct-reader__words">
        {hasContent(label) ? (
          <>
            <span className="ct-reader__start">
              {isPickable ? (
                <ToggleButton
                  className="ct-reader__label"
                  excludeFromTabOrder
                  isSelected={isPicked}
                  onChange={() => toggle(id)}
                >
                  {label}
                </ToggleButton>
              ) : (
                <span className="ct-reader__label">{label}</span>
              )}
              {first}
            </span>
            {rest}
          </>
        ) : (
          children
        )}
      </Words>
      {hasContent(detail) && <span className="ct-reader__detail">{detail}</span>}{" "}
    </span>
  );
}
