// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import type { ReactNode } from "react";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";
import {
  ComboBox,
  DatePicker,
  InputAddon,
  InputGroup,
  ListBoxItem,
  NumberField,
  SearchField,
  TextArea,
  TextField,
  TimeField,
  TitleField,
} from "../index";

const files = ts.sys
  .readDirectory(`${ts.sys.getCurrentDirectory()}/src`, [".css"])
  .map((file) => ts.sys.readFile(file) ?? "");
const rules = files.flatMap((css) =>
  [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector!.trim(),
    body: body!,
  })),
);
const applies = (root: Element, has: (rule: (typeof rules)[number]) => boolean) =>
  rules.filter(has).some(({ selector }) => root.querySelector(selector));

afterEach(cleanup);

const fields: Record<string, (props: { isReadOnly?: boolean }) => ReactNode> = {
  TextField: (props) => <TextField aria-label="a" {...props} />,
  TextArea: (props) => <TextArea aria-label="a" {...props} />,
  NumberField: (props) => <NumberField aria-label="a" showSteppers {...props} />,
  SearchField: (props) => <SearchField aria-label="a" {...props} />,
  "SearchField with actions": (props) => (
    <SearchField aria-label="a" actions="Filters" {...props} />
  ),
  "NumberField in a group": (props) => (
    <InputGroup>
      <InputAddon>$</InputAddon>
      <NumberField aria-label="a" {...props} />
    </InputGroup>
  ),
  ComboBox: (props) => (
    <ComboBox aria-label="a" {...props}>
      <ListBoxItem id="a">Coffee</ListBoxItem>
    </ComboBox>
  ),
  DatePicker: (props) => <DatePicker aria-label="a" {...props} />,
  TimeField: (props) => <TimeField aria-label="a" {...props} />,
};

describe("the styles match what React Aria sets", () => {
  it.each(Object.entries({ ...fields, TitleField: () => <TitleField aria-label="a" /> }))(
    "%s shows that it has focus",
    (_name, Field) => {
      const { container } = render(<Field />);
      const isRing = ({ selector, body }: (typeof rules)[number]) =>
        selector.includes("focus") && /box-shadow:[^;]*--ct-focus/.test(body);
      expect(applies(container, isRing)).toBe(false);
      const input = container.querySelector<HTMLElement>(
        "input:not([type=hidden]), textarea, [role=spinbutton]",
      );
      act(() => input!.focus());
      expect(applies(container, isRing)).toBe(true);
    },
  );
  it.each(Object.entries(fields))("%s shows that it is read-only", (_name, Field) => {
    const { container } = render(<Field isReadOnly />);
    expect(
      applies(
        container,
        ({ selector, body }) =>
          selector.includes("[data-read") && body.includes("background-color"),
      ),
    ).toBe(true);
  });
});
