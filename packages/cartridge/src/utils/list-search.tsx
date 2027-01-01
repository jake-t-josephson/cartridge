import { Autocomplete, Input, SearchField, useFilter } from "react-aria-components";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { pressFirstMatch } from "./press-first-match";

/** The search box on top of a `Menu` or `Select`, and the list it filters */
export function ListSearch({
  label,
  text,
  onTextChange,
  children,
}: {
  label: string;
  text: string;
  onTextChange: (text: string) => void;
  children: ReactNode;
}) {
  const { contains } = useFilter({ sensitivity: "base", ignorePunctuation: true });
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ height: number; width: number }>();
  const isTouch = globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;
  return (
    <div
      ref={ref}
      className="ct-menu__searchable"
      style={
        size &&
        ({
          "--ct-menu-h": `${size.height}px`,
          "--ct-menu-w": `${size.width}px`,
        } as CSSProperties)
      }
    >
      <Autocomplete
        filter={contains}
        inputValue={text}
        onInputChange={(next) => {
          setSize((before) => before ?? ref.current?.getBoundingClientRect());
          onTextChange(next);
        }}
      >
        <SearchField aria-label={label} autoFocus={!isTouch} className="ct-menu__search">
          <Input
            className="ct-menu__search-input"
            placeholder={`${label}…`}
            onKeyDownCapture={pressFirstMatch}
          />
        </SearchField>
        {children}
      </Autocomplete>
    </div>
  );
}
