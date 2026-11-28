import {
  ListBox as RACListBox,
  type ListBoxProps as RACListBoxProps,
  ListBoxItem as RACListBoxItem,
  type ListBoxItemProps as RACListBoxItemProps,
  ListBoxSection as RACListBoxSection,
  type ListBoxSectionProps as RACListBoxSectionProps,
  Header,
  Collection,
  composeRenderProps,
} from "react-aria-components";
import type { ReactNode } from "react";
import { cx } from "../../utils/cx";
import { Check } from "lucide-react";

export interface ListBoxProps<T extends object> extends RACListBoxProps<T> {
  children: ReactNode;
}

export function ListBox<T extends object>({ className, ...props }: ListBoxProps<T>) {
  return (
    <RACListBox
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-listbox", cls),
      )}
    />
  );
}

export interface ListBoxItemProps extends RACListBoxItemProps {
  children: ReactNode;
}

export function ListBoxItem({ className, children, ...props }: ListBoxItemProps) {
  return (
    <RACListBoxItem
      {...props}
      className={composeRenderProps(className, (cls) =>
        cx("ct-listbox__item", cls),
      )}
    >
      {composeRenderProps(children, (ch, { isSelected }) => (
        <>
          {isSelected ? <Check size={14} aria-hidden="true" /> : <span className="ct-listbox__item-check-gap" />}
          {ch}
        </>
      ))}
    </RACListBoxItem>
  );
}

export interface ListBoxSectionProps<T> extends RACListBoxSectionProps<T> {
  title?: string;
  children: ReactNode;
}

export function ListBoxSection<T extends object>({ title, children, ...props }: ListBoxSectionProps<T>) {
  return (
    <RACListBoxSection {...props} className="ct-listbox__section">
      {title && <Header className="ct-listbox__section-label">{title}</Header>}
      <Collection items={props.items}>{children}</Collection>
    </RACListBoxSection>
  );
}
