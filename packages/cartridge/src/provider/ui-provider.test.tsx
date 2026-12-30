import { renderToString } from "react-dom/server";
import { useLocale } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { useContext } from "react";
import { StringsContext, UIProvider } from "./ui-provider";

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
