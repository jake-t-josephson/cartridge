import type { ComponentProps } from "react";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";

export type PreviewProps = ComponentProps<"div">;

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
 */
export function Preview({ className, ...props }: PreviewProps) {
  return (
    <ShellSlots value={OWN_SLOTS}>
      <div {...props} className={cx("ct-preview", className)} />
    </ShellSlots>
  );
}
