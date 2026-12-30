const BARS =
  "212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112".split(
    ",",
  );

const TO_TEXT = 100;
const START_TEXT = 104;
const START_DIGITS = 105;
const STOP = 106;

function symbols(value: string) {
  const digits = /^\d{4,}/.exec(value)?.[0] ?? "";
  const pairs = digits.slice(0, digits.length - (digits.length % 2));
  const rest = value.slice(pairs.length);
  const text = [...rest].map((char) => char.charCodeAt(0) - 32);
  if (!pairs) return [START_TEXT, ...text];
  const numbers = pairs.match(/../g)!.map(Number);
  return [START_DIGITS, ...numbers, ...(rest ? [TO_TEXT, ...text] : [])];
}

/** The widths of the bars and gaps in turn, starting with a bar. Null if a character can't be in one. */
export function code128(value: string) {
  if (!/^[ -~]+$/.test(value)) return null;
  const codes = symbols(value);
  const check = codes.reduce((sum, code, i) => sum + code * Math.max(i, 1), 0) % 103;
  return [...codes, check, STOP].flatMap((code) => [...BARS[code]!].map(Number));
}
