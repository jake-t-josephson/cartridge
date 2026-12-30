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
import { Dialog } from "../dialog/dialog";

export interface CommandMenuProps<T extends object> extends Pick<
  MenuProps<T>,
  "items" | "children" | "dependencies"
> {
  onAction?: (id: Key) => void;
  /** What it's for, such as "Search Longplay" */
  "aria-label": string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** What is typed */
  search: string;
  /** Change the items to what matches: the menu doesn't filter by itself, so results from a server can be in it */
  onSearchChange: (search: string) => void;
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
 * <CommandMenu aria-label="Search" isOpen={false} onOpenChange={(isOpen) => console.log(isOpen)} search="" onSearchChange={(text) => console.log(text)}>
 *   <MenuSection title="Go to">
 *     <MenuItem id="inbox" href="/inbox">Inbox</MenuItem>
 *   </MenuSection>
 * </CommandMenu>
 */
export function CommandMenu<T extends object>({
  "aria-label": label,
  isOpen,
  onOpenChange,
  search,
  onSearchChange,
  placeholder = label,
  items,
  children,
  onAction,
  dependencies,
  className,
  ref,
}: CommandMenuProps<T>) {
  const strings = useContext(StringsContext);
  return (
    <Dialog
      title={label}
      isTitleHidden
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      ref={ref}
      className={cx("ct-command-menu", className)}
    >
      <Autocomplete inputValue={search} onInputChange={onSearchChange}>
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
          onAction={(id) => {
            onOpenChange(false);
            onAction?.(id);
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
