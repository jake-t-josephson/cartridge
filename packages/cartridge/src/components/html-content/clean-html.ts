const RUNS_OR_LOADS =
  "script, noscript, iframe, frame, object, embed, applet, portal, meta, link, base, audio, video, source, track, template";

const WEB_ADDRESS =
  /\s(?:src|srcset|background|poster)\s*=\s*["']?\s*(?:https?:)?\/\/|url\(\s*(?:["']|&quot;|&#39;)?\s*(?:https?:)?\/\//i;

const SAFE_LINK = /^(?:https?:|mailto:|tel:)/i;

const STYLE = `
  :root { color-scheme: light; background: #fff; }
  html, body { height: auto !important; min-height: 0 !important; max-height: none !important; }
  body { display: flow-root; margin: 0; padding: 16px; color: #1c1c1e; font: 15px/1.5 system-ui, sans-serif; overflow-wrap: break-word; }
  img { max-width: 100%; height: auto; }
  blockquote { margin-inline: 0; border-inline-start: 2px solid #d4d4d8; padding-inline-start: 12px; }
`;

/** The frame is as tall as its content, so content as tall as the frame would never stop growing. */
const withoutFrameHeights = (css: string) =>
  css.replace(/(?<![\w-])[\d.]+(?:[sld]?v(?:h|b)|vmax)\b/gi, "auto");

/** Says if some HTML would load pictures from the web, so a button can offer to show them. */
export const hasWebImages = (html: string) => WEB_ADDRESS.test(html);

const words = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function clean(html: string, allowsWebImages: boolean) {
  const page = new DOMParser().parseFromString(html, "text/html");
  page.querySelectorAll(RUNS_OR_LOADS).forEach((element) => element.remove());
  page.querySelectorAll("*").forEach((element) => {
    for (const { name } of [...element.attributes])
      if (/^on|^(?:ping|srcdoc|action|formaction|autofocus|target)$/i.test(name))
        element.removeAttribute(name);
    const style = element.getAttribute("style");
    if (style) element.setAttribute("style", withoutFrameHeights(style));
  });
  page.querySelectorAll("style").forEach((style) => {
    style.textContent = withoutFrameHeights(style.textContent ?? "");
  });
  page.querySelectorAll("a, area").forEach((link) => {
    for (const name of ["href", "xlink:href"]) {
      const address = link.getAttribute(name)?.trim();
      if (address && !SAFE_LINK.test(address)) link.removeAttribute(name);
    }
  });
  page.querySelectorAll("img").forEach((image) => {
    const address = image.getAttribute("src")?.trim() ?? "";
    const isInside = /^data:image\//i.test(address);
    if (isInside || (allowsWebImages && /^(?:https?:)?\/\//i.test(address))) return;
    image.removeAttribute("src");
    image.removeAttribute("srcset");
  });
  return page;
}

export function pageOf(html: string, title: string, allowsWebImages: boolean) {
  const { head, body } = clean(html, allowsWebImages);
  const content = body.localName === "body" ? body.outerHTML : "<body></body>";
  const styles = [...head.querySelectorAll("style")].map((s) => s.outerHTML).join("");
  const images = allowsWebImages ? "data: https: http:" : "data:";
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src ${images}; base-uri 'none'; form-action 'none'"><meta name="referrer" content="no-referrer"><base target="_blank"><title>${words(title)}</title><style>${STYLE}</style>${styles}</head>${content}</html>`;
}
