import type { Meta, StoryObj } from "@storybook/react";

function TokenSwatch({ name, value }: { name: string; value: string }) {
  const isColor =
    value.startsWith("#") ||
    value.startsWith("rgb") ||
    value.startsWith("hsl") ||
    value.startsWith("oklch") ||
    value.startsWith("light-dark");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "8px 0",
        borderBottom: "1px solid var(--ct-border)",
      }}
    >
      {isColor && (
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "var(--ct-radius-sm)",
            background: value,
            border: "var(--ct-outline-w) solid var(--ct-outline)",
            flexShrink: 0,
          }}
        />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <code
          style={{
            fontSize: 13,
            fontFamily: "monospace",
            color: "var(--ct-text)",
          }}
        >
          {name}
        </code>
        <div
          style={{
            fontSize: 12,
            color: "var(--ct-text-subtle)",
            marginTop: 2,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

function TokenGroup({ label, prefix }: { label: string; prefix: string }) {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const tokens: { name: string; value: string }[] = [];

  // Walk all custom properties on :root that match the prefix
  for (const prop of Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return Array.from(sheet.cssRules);
    } catch {
      return [];
    }
  })) {
    if (prop instanceof CSSStyleRule && prop.selectorText === ":root") {
      for (let i = 0; i < prop.style.length; i++) {
        const name = prop.style.item(i);
        if (name.startsWith(prefix)) {
          const value = styles.getPropertyValue(name).trim();
          tokens.push({ name, value });
        }
      }
    }
  }

  if (tokens.length === 0) return null;

  return (
    <section style={{ marginBottom: 32 }}>
      <h3
        style={{
          fontFamily: "var(--ct-font-display)",
          fontSize: 16,
          marginBottom: 8,
          color: "var(--ct-text)",
        }}
      >
        {label}
      </h3>
      {tokens.map((t) => (
        <TokenSwatch key={t.name} name={t.name} value={t.value} />
      ))}
    </section>
  );
}

function TokensPage() {
  const groups: { label: string; prefix: string }[] = [
    { label: "Surfaces", prefix: "--ct-bg" },
    { label: "Text", prefix: "--ct-text" },
    { label: "Primary", prefix: "--ct-primary" },
    { label: "Accent", prefix: "--ct-accent" },
    { label: "Danger", prefix: "--ct-danger" },
    { label: "Outline & Shadow", prefix: "--ct-outline" },
    { label: "Radius", prefix: "--ct-radius" },
    { label: "Spacing", prefix: "--ct-space" },
    { label: "Typography", prefix: "--ct-font" },
    { label: "Chart Colors", prefix: "--ct-chart" },
    { label: "Status Colors", prefix: "--ct-status" },
    { label: "Motion", prefix: "--ct-duration" },
  ];

  return (
    <div
      style={{
        padding: 24,
        background: "var(--ct-bg)",
        minHeight: "100vh",
        color: "var(--ct-text)",
      }}
    >
      <h1
        style={{
          fontFamily: "var(--ct-font-display)",
          fontSize: 28,
          marginBottom: 32,
        }}
      >
        Design Tokens
      </h1>
      {groups.map((g) => (
        <TokenGroup key={g.prefix} {...g} />
      ))}
    </div>
  );
}

const meta: Meta = {
  title: "Foundation/Tokens",
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

export const All: Story = {
  render: () => <TokensPage />,
  name: "All tokens",
};
