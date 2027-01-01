import {
  Autocomplete,
  Collection,
  Header,
  Input,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  type MenuItemProps as RACMenuItemProps,
  type MenuProps as RACMenuProps,
  MenuSection as RACMenuSection,
  type MenuSectionProps as RACMenuSectionProps,
  MenuTrigger as RACMenuTrigger,
  type MenuTriggerProps as RACMenuTriggerProps,
  Popover,
  PopoverContext,
  SearchField,
  SubmenuTrigger as RACSubmenuTrigger,
  type SubmenuTriggerProps,
  composeRenderProps,
  useFilter,
} from "react-aria-components";
import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type Key,
  type ReactNode,
  type RefAttributes,
} from "react";
import { Check, ChevronRight, Plus } from "lucide-react";
import { StringsContext, useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { pressFirstMatch } from "../../utils/press-first-match";
import { useIsPhone } from "../../utils/use-is-phone";
import type { ActionTone, Placement } from "../../vocabulary";
import { Dialog, type DialogProps, InDialogContext } from "../dialog/dialog";

export type { SubmenuTriggerProps };

export interface MenuTriggerProps extends Omit<RACMenuTriggerProps, "trigger"> {
  /** The button first, then its `Menu` */
  children: ReactNode;
}

/**
 * Opens a `Menu` when its button is pressed. For right-click use `ContextMenu`.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Actions</Button>
 *   <Menu onAction={(id) => console.log(id)}>
 *     <MenuItem id="rename" shortcut="⌘R">Rename</MenuItem>
 *     <MenuItem id="copy">Copy</MenuItem>
 *     <Separator />
 *     <MenuItem id="delete" tone="danger">Delete</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function MenuTrigger(props: MenuTriggerProps) {
  return <RACMenuTrigger {...props} />;
}

function MenuSearch({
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
  const isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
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

export interface MenuProps<T extends object>
  extends RACMenuProps<T>, RefAttributes<HTMLDivElement> {
  /** Which side it opens on */
  placement?: Placement;
  /** Adds a search box on top, with these words in it, such as "Change category". Use it when there are more than about eight items. On a phone the menu is then a drawer from the bottom, with `aria-label` as its title, unless it's already inside a `Dialog`. */
  searchLabel?: string;
  /** With `searchLabel`, offers to create what was typed. Gives you the words, trimmed. */
  onCreate?: (name: string) => void;
}

/**
 * A list of actions. Works inside `MenuTrigger`, `MenubarMenu`, `SubmenuTrigger` and
 * `ContextMenu`. To choose a value in a form, use `Select`.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Actions</Button>
 *   <Menu onAction={(id) => console.log(id)}>
 *     <MenuSection title="Budget">
 *       <MenuItem id="copy" shortcut="⌘C">Copy last month</MenuItem>
 *       <MenuItem id="plan" href="/henge/budgeting">Plan the year</MenuItem>
 *     </MenuSection>
 *     <MenuItem id="delete" tone="danger">Delete</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Sort by</Button>
 *   <Menu selectionMode="single" defaultSelectedKeys={["date"]}>
 *     <MenuItem id="date">Date</MenuItem>
 *     <MenuItem id="amount">Amount</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Food</Button>
 *   <Menu searchLabel="Change category" selectionMode="single" defaultSelectedKeys={["food"]}>
 *     <MenuItem id="food" textValue="Food"><ColorSwatch value="#319751" /> Food</MenuItem>
 *     <MenuItem id="travel" textValue="Travel"><ColorSwatch value="#2961ce" /> Travel</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function Menu<T extends object>({
  placement,
  searchLabel,
  onCreate,
  ...props
}: MenuProps<T>) {
  const scopeAttrs = useScopeAttrs();
  const isInDialog = useContext(InDialogContext);
  const isPhone = useIsPhone();
  const isDrawer = isPhone && !!searchLabel && !isInDialog;
  const around = useContext(PopoverContext);
  const isSubmenu =
    !!around && "trigger" in around && around.trigger === "SubmenuTrigger";
  const opens = isPhone && isSubmenu ? "bottom start" : placement;
  const list = {
    ...props,
    escapeKeyBehavior: props.escapeKeyBehavior ?? "none",
  } as const;
  if (isDrawer)
    return (
      <Dialog
        title={props["aria-label"] ?? searchLabel}
        placement="bottom"
        className="ct-menu-drawer"
      >
        <SearchableMenu {...list} searchLabel={searchLabel} onCreate={onCreate} />
      </Dialog>
    );
  return (
    <Popover {...scopeAttrs} {...(opens && { placement: opens })} className="ct-menu">
      {searchLabel ? (
        <SearchableMenu {...list} searchLabel={searchLabel} onCreate={onCreate} />
      ) : (
        <MenuList {...list} />
      )}
    </Popover>
  );
}

const CREATE = "ct-create";

function MenuList<T extends object>({ className, ...props }: RACMenuProps<T>) {
  return (
    <RACMenu
      {...props}
      className={composeRenderProps(className, (cls) => cx("ct-menu__list", cls))}
    />
  );
}

function SearchableMenu<T extends object>({
  searchLabel,
  onCreate,
  items,
  children,
  onAction,
  ...props
}: RACMenuProps<T> & { searchLabel: string; onCreate?: (name: string) => void }) {
  const strings = useContext(StringsContext);
  const [text, setText] = useState("");
  const name = text.trim();
  return (
    <MenuSearch label={searchLabel} text={text} onTextChange={setText}>
      <MenuList<T>
        renderEmptyState={() => (
          <span className="ct-menu__empty">{strings.noMatches}</span>
        )}
        {...props}
        onAction={(...args) => {
          if (args[0] !== CREATE) onAction?.(...args);
        }}
      >
        <Collection items={items}>{children}</Collection>
        {onCreate && name && (
          <RACMenuSection
            aria-label={strings.createLabel}
            selectionMode="none"
            className="ct-menu__section"
          >
            <MenuItem id={CREATE} textValue={text} onAction={() => onCreate(name)}>
              <span className="ct-menu__create">
                <Plus size={14} aria-hidden="true" />
                {`${strings.createLabel} “${name}”`}
              </span>
            </MenuItem>
          </RACMenuSection>
        )}
      </MenuList>
    </MenuSearch>
  );
}

/** React Aria can't give an item another id, so the next step's items may not take over the last one's. */
function keyedById(children: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<{ id?: Key; children?: ReactNode }>(child)) return child;
    const { id, children: inside } = child.props;
    if (child.type === Fragment) return <Fragment>{keyedById(inside)}</Fragment>;
    return child.key === null && id !== undefined
      ? cloneElement(child, { key: id })
      : child;
  });
}

export interface MenuDrawerProps<T extends object>
  extends
    Omit<MenuProps<T>, "placement">,
    Pick<DialogProps, "title" | "isOpen" | "onOpenChange" | "onBack"> {}

/**
 * A `Menu` in a drawer from the bottom, for a phone. To go a step deeper, change its
 * `title`, `onBack` and items instead of opening another one: the drawer stays, so menus
 * never stack. It doesn't close by itself after a choice.
 *
 * @example
 * <MenuDrawer title="3 selected" isOpen={false} onOpenChange={(isOpen) => console.log(isOpen)} onAction={(id) => console.log(id)}>
 *   <MenuItem id="tags" showArrow>Edit tags</MenuItem>
 *   <MenuItem id="all">Select all</MenuItem>
 * </MenuDrawer>
 */
export function MenuDrawer<T extends object>({
  title,
  isOpen,
  onOpenChange,
  onBack,
  searchLabel,
  onCreate,
  children,
  ...props
}: MenuDrawerProps<T>) {
  const list = {
    "aria-label": typeof title === "string" ? title : undefined,
    ...props,
    children: typeof children === "function" ? children : keyedById(children),
  };
  return (
    <Dialog
      title={title}
      placement="bottom"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onBack={onBack}
      className="ct-menu-drawer"
    >
      {searchLabel ? (
        <SearchableMenu
          key={searchLabel}
          {...list}
          searchLabel={searchLabel}
          onCreate={onCreate}
        />
      ) : (
        <MenuList {...list} />
      )}
    </Dialog>
  );
}

export interface MenuItemProps extends RACMenuItemProps, RefAttributes<HTMLDivElement> {
  /** `danger` for an action that destroys something */
  tone?: ActionTone;
  /** Shows an arrow, for an item that changes a `MenuDrawer` to its next step. A submenu has one already. */
  showArrow?: boolean;
  /** Keys to show beside it. Display only: you still handle the keys. */
  shortcut?: string;
}

const isWord = (part: unknown) => typeof part === "string" || typeof part === "number";

function wordsOf(children: MenuItemProps["children"]) {
  const parts = Array.isArray(children) ? (children as unknown[]) : [children];
  return parts.every(isWord) ? parts.join("") : undefined;
}

/**
 * One action in a `Menu`. Shows a tick when the menu has a selection, and an arrow
 * when it opens a submenu.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">File</Button>
 *   <Menu>
 *     <MenuItem id="save" shortcut="⌘S">Save</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function MenuItem({
  className,
  tone = "neutral",
  showArrow = false,
  shortcut,
  children,
  textValue,
  ...props
}: MenuItemProps) {
  return (
    <RACMenuItem
      {...props}
      textValue={textValue ?? wordsOf(children)}
      className={composeRenderProps(className, (cls) => cx("ct-menu__item", cls))}
      data-tone={tone}
    >
      {composeRenderProps(
        children,
        (content, { hasSubmenu, isSelected, selectionMode }) => (
          <>
            <span className="ct-menu__item-label">{content}</span>
            {selectionMode !== "none" && (
              <span className="ct-item-check">
                {isSelected && <Check size={14} aria-hidden="true" />}
              </span>
            )}
            {shortcut && <kbd className="ct-menu__item-shortcut">{shortcut}</kbd>}
            {(hasSubmenu || showArrow) && (
              <ChevronRight
                size={14}
                className="ct-menu__submenu-arrow"
                aria-hidden="true"
              />
            )}
          </>
        ),
      )}
    </RACMenuItem>
  );
}

export interface MenuSectionProps<T extends object>
  extends RACMenuSectionProps<T>, RefAttributes<HTMLElement> {
  /** Heading of the group */
  title?: ReactNode;
}

/**
 * A titled group inside a `Menu`. To split without a title, use `Separator`.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">Edit</Button>
 *   <Menu>
 *     <MenuSection title="Clipboard">
 *       <MenuItem id="copy">Copy</MenuItem>
 *     </MenuSection>
 *     <Separator />
 *     <MenuItem id="delete" tone="danger">Delete</MenuItem>
 *   </Menu>
 * </MenuTrigger>
 */
export function MenuSection<T extends object>({
  title,
  children,
  items,
  dependencies,
  className,
  ...props
}: MenuSectionProps<T>) {
  return (
    <RACMenuSection {...props} className={cx("ct-menu__section", className)}>
      {title && <Header className="ct-menu__section-label">{title}</Header>}
      <Collection items={items} dependencies={dependencies}>
        {children}
      </Collection>
    </RACMenuSection>
  );
}

/**
 * Opens a second `Menu` from a `MenuItem`.
 *
 * @example
 * <MenuTrigger>
 *   <Button variant="outline">File</Button>
 *   <Menu>
 *     <SubmenuTrigger>
 *       <MenuItem>Share</MenuItem>
 *       <Menu>
 *         <MenuItem id="email">Email</MenuItem>
 *       </Menu>
 *     </SubmenuTrigger>
 *   </Menu>
 * </MenuTrigger>
 */
export const SubmenuTrigger = RACSubmenuTrigger;
