import {
  type ComponentProps,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { cx } from "../../utils/cx";
import { pageOf } from "./clean-html";

export interface HtmlContentProps extends Omit<
  ComponentProps<"iframe">,
  "children" | "sandbox" | "src" | "srcDoc" | "title"
> {
  /** What it is, such as "Message from Sam". For screen readers. */
  "aria-label": string;
  /** The HTML to show */
  html: string;
  /**
   * Loads pictures from the web. Whoever sent the HTML can then see that it was opened, so ask
   * first. `hasWebImages` says if there are any.
   */
  allowsWebImages?: boolean;
}

const never = () => () => undefined;

/**
 * HTML from someone you don't know, such as an email, in a frame of its own. Nothing in it runs,
 * its styles stay inside, links open in a new tab and pictures from the web stay out until
 * `allowsWebImages`. It is always on white, as emails are made for that, and it grows with its
 * content. For Markdown use `Markdown`.
 *
 * @example
 * <HtmlContent aria-label="Message from Sam" html="See you at <b>7</b>." />
 */
export function HtmlContent({
  "aria-label": label,
  html,
  allowsWebImages = false,
  className,
  ref,
  ...props
}: HtmlContentProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  useImperativeHandle(ref, () => frame.current!);
  const canRead = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const page = useMemo(
    () => (canRead ? pageOf(html, label, allowsWebImages) : undefined),
    [canRead, html, label, allowsWebImages],
  );

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let width = 0;
    let watcher: ResizeObserver | undefined;

    const fit = () => {
      const root = element.contentDocument?.documentElement;
      const body = element.contentDocument?.body;
      if (!root || !body) return;
      if (element.clientWidth !== width) {
        width = element.clientWidth;
        body.style.zoom = "1";
        const needed = root.scrollWidth;
        if (needed > width) body.style.zoom = String(Math.max(width / needed, 0.5));
      }
      element.style.blockSize = `${Math.ceil(root.getBoundingClientRect().height)}px`;
    };
    const start = () => {
      watcher?.disconnect();
      width = 0;
      fit();
      watcher = new ResizeObserver(fit);
      watcher.observe(element);
      if (element.contentDocument?.body) watcher.observe(element.contentDocument.body);
    };

    element.addEventListener("load", start);
    start();
    return () => {
      element.removeEventListener("load", start);
      watcher?.disconnect();
    };
  }, []);

  return (
    <iframe
      {...props}
      ref={frame}
      className={cx("ct-html-content", className)}
      title={label}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      referrerPolicy="no-referrer"
      srcDoc={page}
    />
  );
}
