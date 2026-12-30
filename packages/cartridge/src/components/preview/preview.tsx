import type { ComponentProps, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";
import type { Size, Variant } from "../../vocabulary";
import { CodeBlock } from "../code-block";

export interface PreviewProps extends ComponentProps<"div"> {
  /** `outline` puts it in the middle of a box, for a page about components. `ghost` adds nothing around it. */
  variant?: Extract<Variant, "outline" | "ghost">;
  /** `sm` is a small picture of it that can't be pressed, such as in a list of layouts. `lg` is a tall window that scrolls, for a whole page. */
  size?: Size;
  /** What changes the example, under it, such as a `Switch` for each option */
  toolbar?: ReactNode;
  /** The code of the example, under it, to copy */
  code?: string;
}

const OWN_SLOTS = { actions: null, side: null, isPreview: true };

/**
 * Keeps an example of a page apart from the real page around it, such as in a component
 * gallery or a picker of layouts. A `Page`, `SidePanel`, `ActionBar` or `AppShell` in here stays in here,
 * instead of filling the bars of the app it's shown in.
 *
 * @example
 * <Preview>
 *   <Page title="Rules" actions={<Button>New rule</Button>}>
 *     <Card>Contains “trader joe”</Card>
 *   </Page>
 * </Preview>
 *
 * @example
 * <Preview variant="outline" toolbar={<Switch>Disabled</Switch>} code="<Button>Save</Button>">
 *   <Button>Save</Button>
 * </Preview>
 *
 * @example
 * <GridList aria-label="Components" layout="cards">
 *   <GridListItem id="button" textValue="Button" href="/components/button">
 *     <Stack gap="sm">
 *       <Preview size="sm"><Button>Save</Button></Preview>
 *       <Text isStrong>Button</Text>
 *     </Stack>
 *   </GridListItem>
 * </GridList>
 */
export function Preview({
  variant = "ghost",
  size = "md",
  toolbar,
  code,
  className,
  children,
  ...props
}: PreviewProps) {
  const isPlain = variant === "ghost" && size === "md" && !toolbar && !code;
  if (isPlain)
    return (
      <div {...props} className={cx("ct-preview", className)}>
        <ShellSlots value={OWN_SLOTS}>{children}</ShellSlots>
      </div>
    );
  return (
    <div
      {...props}
      className={cx("ct-preview-frame", className)}
      data-variant={variant}
      data-size={size}
    >
      <div className="ct-preview-frame__stage" inert={size === "sm"}>
        <div className="ct-preview">
          <ShellSlots value={OWN_SLOTS}>{children}</ShellSlots>
        </div>
      </div>
      {toolbar && <div className="ct-preview-frame__toolbar">{toolbar}</div>}
      {code && <CodeBlock language="tsx" showLineNumbers code={code} />}
    </div>
  );
}
