import {
  Autocomplete,
  Collection,
  Input,
  type Key,
  Menu,
  type MenuProps,
  SearchField,
} from "react-aria-components";
import { useContext, type Ref } from "react";
import { Search } from "lucide-react";
import { StringsContext } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { pressFirstMatch } from "../../utils/press-first-match";
import { Dialog, type DialogProps } from "../dialog/dialog";

export interface CommandMenuProps<T extends object>
  extends
    Pick<MenuProps<T>, "items" | "children" | "dependencies">,
    Pick<DialogProps, "id" | "style"> {
  /** Gets the `id` of the item that was picked */
  onAction?: (key: Key) => void;
  /** What it's for, such as "Search Longplay" */
  "aria-label": string;
  /** Whether it is open. Update it in `onOpenChange`. */
  isOpen: boolean;
  /** Tells you when it opens or closes */
  onOpenChange: (isOpen: boolean) => void;
  /** What is typed */
  inputValue: string;
  /** Change the items to what matches: the menu doesn't filter by itself, so results from a server can be in it */
  onInputChange: (inputValue: string) => void;
  /** A hint in the empty field, such as an example. Not a label. */
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
}

/**
 * Finds anything and goes there, from the keyboard: a search box over a list of places and
 * actions. Open it with ⌘K. Fill it with `MenuItem`s in `MenuSection`s, with an `href` or an
 * `onAction`; it closes after one is picked. For a few actions beside a button use `Menu`.
 *
 * @example
 * <CommandMenu aria-label="Search" isOpen={false} onOpenChange={(isOpen) => console.log(isOpen)} inputValue="" onInputChange={(text) => console.log(text)}>
 *   <MenuSection title="Go to">
 *     <MenuItem id="inbox" href="/inbox">Inbox</MenuItem>
 *   </MenuSection>
 * </CommandMenu>
 */
export function CommandMenu<T extends object>({
  "aria-label": label,
  isOpen,
  onOpenChange,
  inputValue,
  onInputChange,
  placeholder = label,
  items,
  children,
  onAction,
  dependencies,
  className,
  ref,
  ...props
}: CommandMenuProps<T>) {
  const strings = useContext(StringsContext);
  return (
    <Dialog
      {...props}
      title={label}
      isTitleHidden
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      ref={ref}
      className={cx("ct-command-menu", className)}
    >
      <Autocomplete inputValue={inputValue} onInputChange={onInputChange}>
        <SearchField aria-label={label} autoFocus className="ct-command-menu__search">
          <Search size={18} aria-hidden="true" />
          <Input
            className="ct-command-menu__input"
            placeholder={placeholder}
            onKeyDownCapture={pressFirstMatch}
          />
        </SearchField>
        <Menu
          aria-label={label}
          className="ct-menu__list ct-command-menu__list"
          dependencies={dependencies}
          onAction={(key) => {
            onOpenChange(false);
            onAction?.(key);
          }}
          renderEmptyState={() => (
            <span className="ct-menu__empty">{strings.noMatches}</span>
          )}
        >
          <Collection items={items}>{children}</Collection>
        </Menu>
      </Autocomplete>
    </Dialog>
  );
}
