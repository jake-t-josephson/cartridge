// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { useLocale } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { useContext } from "react";
import { ImageField, Pagination, Select } from "..";
import { StringsContext, UIProvider, useScopeAttrs } from "./ui-provider";

function Shown() {
  return `${useLocale().locale} ${useContext(StringsContext).closeLabel}`;
}

describe("UIProvider", () => {
  it("keeps the outer language and words inside another provider", () => {
    const html = renderToString(
      <UIProvider locale="fr-FR" strings={{ closeLabel: "Fermer" }}>
        <UIProvider theme="dark">
          <Shown />
        </UIProvider>
      </UIProvider>,
    );
    expect(html).toContain("fr-FR Fermer");
  });
  it("starts in English", () => {
    expect(
      renderToString(
        <UIProvider>
          <Shown />
        </UIProvider>,
      ),
    ).toContain("en-US Close");
  });
});

describe("scope", () => {
  const Attrs = () => JSON.stringify(useScopeAttrs());
  const inside = (outer: object, inner: object) =>
    JSON.parse(
      renderToString(
        <UIProvider {...outer}>
          <UIProvider {...inner}>
            <Attrs />
          </UIProvider>
        </UIProvider>,
      )
        .replace(/<[^>]*>/g, "")
        .replaceAll("&quot;", '"'),
    ) as Record<string, string>;

  it("always names its style, so [data-cartridge] tokens reach everything", () => {
    expect(inside({}, {})).toEqual({ "data-cartridge": "classic" });
  });
  it("changes only what you set", () => {
    const outer = {
      theme: "dark",
      density: "compact",
      cartridge: "modern",
      isPrivate: true,
    };
    expect(inside(outer, {})).toEqual({
      "data-theme": "dark",
      "data-density": "compact",
      "data-cartridge": "modern",
      "data-private": "",
    });
  });
  it("goes back to the usual one when you ask for it", () => {
    const outer = {
      theme: "dark",
      density: "touch",
      cartridge: "handheld",
      isColorBlindSafe: true,
      isPrivate: true,
    };
    const inner = {
      theme: "system",
      density: "default",
      cartridge: "classic",
      isColorBlindSafe: false,
      isPrivate: false,
    };
    expect(inside(outer, inner)).toEqual({
      "data-theme": "system",
      "data-cartridge": "classic",
    });
  });
});

it("says everything a control adds by itself in your words", () => {
  render(
    <UIProvider
      strings={{
        previousPageLabel: "Vorige",
        nextPageLabel: "Volgende",
        pageLabel: "Pagina",
        selectPlaceholder: "Kies…",
        addPictureLabel: "Foto toevoegen",
      }}
    >
      <Pagination totalPages={2} />
      <Select label="Fruit" items={[]}>
        {[]}
      </Select>
      <ImageField label="Foto" onSelect={() => undefined} />
    </UIProvider>,
  );
  for (const name of ["Vorige", "Volgende", "Pagina 1"])
    expect(screen.getByRole("button", { name })).toBeTruthy();
  expect(screen.getByText("Kies…")).toBeTruthy();
  expect(screen.getByText("Foto toevoegen")).toBeTruthy();
});
