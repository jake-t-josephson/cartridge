import type { Token } from "../../utils/highlight";
import type { Span } from "../../utils/diff-lines";

function cut(tokens: Token[], spans: Span[]) {
  const out: (Token & { isChanged: boolean })[] = [];
  let at = 0;
  for (const token of tokens) {
    const end = at + token.text.length;
    const edges = spans.flat().filter((edge) => edge > at && edge < end);
    const stops = [at, ...edges, end];
    for (let i = 1; i < stops.length; i++) {
      const [from, to] = [stops[i - 1]!, stops[i]!];
      out.push({
        text: token.text.slice(from - at, to - at),
        kind: token.kind,
        isChanged: spans.some(([a, b]) => from >= a && to <= b),
      });
    }
    at = end;
  }
  return out;
}

export function CodeText({ tokens, spans = [] }: { tokens: Token[]; spans?: Span[] }) {
  return cut(tokens, spans).map(({ text, kind, isChanged }, i) =>
    kind || isChanged ? (
      <span key={i} data-token={kind} data-changed={isChanged || undefined}>
        {text}
      </span>
    ) : (
      text
    ),
  );
}
