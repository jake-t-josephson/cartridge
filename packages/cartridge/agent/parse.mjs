const REGEX_AFTER = /(?:^|[([{=,:;!&|?+\-*%~^<>]|=>|\b(?:return|case|typeof|in|of))$/;

function skipQuoted(code, at) {
  let i = at + 1;
  while (i < code.length && code[i] !== code[at]) i += code[i] === "\\" ? 2 : 1;
  return i + 1;
}

function skipRegex(code, at) {
  let isInClass = false;
  for (let i = at + 1; i < code.length && code[i] !== "\n"; i++) {
    if (code[i] === "\\") i++;
    else if (code[i] === "[") isInClass = true;
    else if (code[i] === "]") isInClass = false;
    else if (code[i] === "/" && !isInClass) return i + 1;
  }
  return at + 1;
}

function skipComment(code, at) {
  const isLine = code[at + 1] === "/";
  const end = code.indexOf(isLine ? "\n" : "*/", at + 2);
  return end < 0 ? code.length : end + (isLine ? 0 : 2);
}

function skipTypes(code, at) {
  let depth = 0;
  for (let i = at; i < code.length; i++) {
    if (code[i] === '"' || code[i] === "'") i = skipQuoted(code, i) - 1;
    else if (code[i] === "<") depth++;
    else if (code[i] === ">" && code[i - 1] !== "=" && --depth === 0) return i + 1;
  }
  return code.length;
}

const isComment = (code, i) =>
  code[i] === "/" && (code[i + 1] === "/" || code[i + 1] === "*");

const opensTag = (code, i) =>
  code[i] === "<" &&
  !/[\w$)\]]/.test(code[i - 1] ?? "") &&
  /^<(?:>|[A-Za-z][\w.-]*(?:[\s/>]|<))/.test(code.slice(i, i + 80)) &&
  !/^<\w+\s+extends\b/.test(code.slice(i, i + 80));

function readCode(code, at, end, tags, inside) {
  let i = at;
  while (i < code.length) {
    const ch = code[i];
    if (ch === end) return i + 1;
    if (isComment(code, i)) i = skipComment(code, i);
    else if (ch === '"' || ch === "'") i = skipQuoted(code, i);
    else if (ch === "`") i = readTemplate(code, i, tags, inside);
    else if (ch === "/" && REGEX_AFTER.test(code.slice(Math.max(0, i - 40), i).trimEnd()))
      i = skipRegex(code, i);
    else if (ch === "{") i = readCode(code, i + 1, "}", tags, inside);
    else if (opensTag(code, i)) i = readElement(code, i, tags, inside);
    else i++;
  }
  return i;
}

function readTemplate(code, at, tags, inside) {
  let i = at + 1;
  while (i < code.length && code[i] !== "`") {
    if (code[i] === "\\") i += 2;
    else if (code.startsWith("${", i)) i = readCode(code, i + 2, "}", tags, inside);
    else i++;
  }
  return i + 1;
}

const choicesIn = (code) =>
  /[({`]|=>/.test(code)
    ? []
    : [...code.matchAll(/(?:\?\??|:|\|\|)\s*(?:"([^"]*)"|'([^']*)')/g)].map(
        (m) => m[1] ?? m[2],
      );

function readElement(code, at, tags, inside) {
  const local = /^[\w.-]*/.exec(code.slice(at + 1))[0];
  const tag = {
    local,
    at,
    props: [],
    hasSpread: false,
    hasWords: false,
    hasCode: false,
    words: "",
    parent: inside?.tag,
    parentProp: inside?.prop,
  };
  if (local) tags.push(tag);
  const within = local ? { tag } : inside;
  let i = at + 1 + local.length;
  if (code[i] === "<") i = skipTypes(code, i);

  while (i < code.length && code[i] !== ">") {
    if (code.startsWith("/>", i)) return i + 2;
    if (isComment(code, i)) {
      i = skipComment(code, i);
      continue;
    }
    if (code[i] === "{") {
      tag.hasSpread ||= /^\{\s*\.\.\./.test(code.slice(i, i + 40));
      i = readCode(code, i + 1, "}", tags, { tag, prop: "" });
      continue;
    }
    const name = /^[\w:-]+/.exec(code.slice(i, i + 200))?.[0];
    if (!name) {
      i++;
      continue;
    }
    const prop = { name, at: i, value: undefined, values: [] };
    tag.props.push(prop);
    i += name.length;
    const equals = /^\s*=\s*/.exec(code.slice(i, i + 200))?.[0];
    if (!equals) continue;
    i += equals.length;
    const start = i;
    if (code[i] === "{") {
      i = readCode(code, i + 1, "}", tags, { tag, prop: name });
      const given = code.slice(start + 1, i - 1).trim();
      if (/^"[^"]*"$|^'[^']*'$/.test(given)) prop.value = given.slice(1, -1);
      else prop.values = choicesIn(given);
    } else {
      const end = code.indexOf(code[i], i + 1);
      i = end < 0 ? code.length : end + 1;
      prop.value = code.slice(start + 1, i - 1);
    }
    prop.valueAt = start;
    prop.end = i;
    if (prop.value !== undefined) prop.values = [prop.value];
  }

  i++;
  while (i < code.length) {
    if (code.startsWith("</", i)) {
      const end = code.indexOf(">", i);
      return end < 0 ? code.length : end + 1;
    }
    if (code[i] === "{") {
      const start = i;
      i = readCode(code, i + 1, "}", tags, within);
      if (/^\{\s*(\/\*[\s\S]*\*\/\s*)?\}$/.test(code.slice(start, i))) continue;
      tag.hasWords = true;
      tag.hasCode = true;
    } else if (code[i] === "<") i = readElement(code, i, tags, within);
    else {
      if (/\S/.test(code[i])) tag.hasWords = true;
      tag.words += code[i];
      i++;
    }
  }
  return i;
}

/** Every JSX tag in some code, in order and with the tag around it, leaving out comments and strings. */
export function readTags(code) {
  const tags = [];
  readCode(code, 0, undefined, tags);
  return tags;
}
