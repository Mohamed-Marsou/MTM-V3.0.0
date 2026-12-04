// Finds the words a visitor can read in the source files, and puts another
// language in their place. English stays in the code and is the key: the French
// and Arabic copies of the site are built from translated copies of the source.
import ts from "typescript";

const SKIP_ATTRIBUTES = /^(className|id|key|href|src|type|rel|target|role|name|variant|icon|tone|kind|d|viewBox|fill|stroke|style|sizes|dir|lang|htmlFor|autoComplete|inputMode|method|action|xmlns|transform|points|data-(?!.*label).*|aria-(controls|labelledby|describedby|current|live|hidden|haspopup))$/;
const SKIP_PROPERTIES = /^(id|slug|href|src|icon|tone|kind|kinds|cover|skin|type|demo|color|path|url|code|dir|moon|image|className|rel|target|method|hash|tag_|variant|source|alternates|card|timeZone|locale)$/;
const SKIP_CALLS = /(querySelector(All)?|getElementById|getAttribute|setAttribute|removeAttribute|addEventListener|removeEventListener|matchMedia|closest|matches|classList\.\w+|getItem|setItem|removeItem|createElement\w*|setProperty|getPropertyValue|startsWith|endsWith|split|Error|getContext|dispatchEvent|require|import)$/;

export interface Found {
  /** The English words; "${0}" marks a value filled in while the site runs. */
  key: string;
  start: number;
  end: number;
  write: (translation: string) => string;
}

/** The text React shows for a piece of JSX text. */
function jsxValue(raw: string): string {
  const lines = raw.split(/\r\n|\n|\r/);
  const kept = lines
    .map((line, index) => {
      let out = line.replace(/\t/g, " ");
      if (index > 0) out = out.replace(/^ +/, "");
      if (index < lines.length - 1) out = out.replace(/ +$/, "");
      return out;
    })
    .filter(Boolean);
  return kept.join(" ");
}

const ENTITIES: Record<string, string> = { "&apos;": "'", "&quot;": '"', "&amp;": "&", "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&copy;": "©" };
const decode = (text: string) => text.replace(/&\w+;/g, (entity) => ENTITIES[entity] ?? entity);

/** Words, not class names, selectors, addresses or code. */
export function readable(value: string): boolean {
  const text = value.replace(/\$\{\d+\}/g, " ").trim();
  if (!/[A-Za-z]{2}/.test(text)) return false;
  if (/^(https?:|mailto:|tel:|\/|\.|#|@|\(|\[|--|use client)/.test(text)) return false;
  if (/[{}<>=;]|\.(webp|png|jpg|svg|json|ts|css|scss|txt|xml)$|px\b|var\(|rgba?\(/.test(text)) return false;
  if (!/\s/.test(text)) return /^[A-Z][a-zé’']+[.!?:,…]?$|^[A-Z]{3,}$/.test(text);
  const words = text.split(/\s+/);
  // A run of class names: all lower case, no punctuation, with a camelCase or hyphen.
  if (words.every((word) => /^[a-z][A-Za-z0-9_-]*$/.test(word)) && words.some((word) => /[A-Z_-]/.test(word))) return false;
  return true;
}

export function find(file: string, code: string): Found[] {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found: Found[] = [];

  const skipped = (node: ts.Node): boolean => {
    const parent = node.parent;
    if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isLiteralTypeNode(parent) || ts.isExternalModuleReference(parent)) return true;
    if (ts.isElementAccessExpression(parent) || ts.isCaseClause(parent)) return true;
    if ((ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent)) && parent.name === node) return true;
    if (ts.isBinaryExpression(parent) && /^(===|!==|==|!=|in)$/.test(parent.operatorToken.getText())) return true;
    for (let up: ts.Node | undefined = parent; up; up = up.parent) {
      if (ts.isJsxAttribute(up)) return SKIP_ATTRIBUTES.test(up.name.getText());
      if (ts.isPropertyAssignment(up) && SKIP_PROPERTIES.test(up.name.getText())) return true;
      if ((ts.isCallExpression(up) || ts.isNewExpression(up)) && SKIP_CALLS.test(up.expression.getText())) return true;
      if (ts.isJsxElement(up) || ts.isBlock(up)) return false;
    }
    return false;
  };

  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) {
      const value = decode(jsxValue(node.text));
      const key = value.trim();
      if (/[A-Za-z]/.test(key)) {
        const lead = value.match(/^\s*/)![0];
        const tail = value.match(/\s*$/)![0];
        found.push({ key, start: node.pos, end: node.end, write: (to) => `{${JSON.stringify(lead + to + tail)}}` });
      }
      return;
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const key = node.text.trim();
      if (!skipped(node) && key) {
        const lead = node.text.match(/^\s*/)![0];
        const tail = node.text.match(/\s*$/)![0];
        const attribute = ts.isJsxAttribute(node.parent);
        found.push({
          key,
          start: node.getStart(),
          end: node.end,
          write: (to) => (attribute ? `{${JSON.stringify(lead + to + tail)}}` : JSON.stringify(lead + to + tail)),
        });
      }
      return;
    }
    if (ts.isTemplateExpression(node)) {
      let text = node.head.text;
      node.templateSpans.forEach((span, index) => (text += `\${${index}}${span.literal.text}`));
      const key = text.trim();
      if (!skipped(node) && key) {
        const lead = text.match(/^\s*/)![0];
        const tail = text.match(/\s*$/)![0];
        const values = node.templateSpans.map((span) => span.expression.getText());
        found.push({
          key,
          start: node.getStart(),
          end: node.end,
          write: (to) =>
            "`" +
            (lead + to + tail).replace(/[`\\]/g, "\\$&").replace(/\$\{(\d+)\}/g, (_, i) => `\${${values[Number(i)]}}`) +
            "`",
        });
        return;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** The source with every translated string put in place. */
/** "own" are the entries written for this file alone. */
export function translateCode(file: string, code: string, words: Record<string, string>, own: Set<string> = new Set()): string {
  let out = code;
  for (const item of find(file, code).sort((a, b) => b.start - a.start)) {
    const to = words[item.key];
    // A lone lower-case word in a string is often a value the code compares, so it
    // changes only when this file asks for it. Text between tags is always safe.
    const risky = /^[a-z]+$/.test(item.key) && /^["'`]/.test(code.slice(item.start, item.end)) && !own.has(item.key);
    if (to !== undefined && !risky) out = out.slice(0, item.start) + item.write(to) + out.slice(item.end);
  }
  return out;
}

export function translateData(data: unknown, words: Record<string, string>, seen?: Set<string>, property = ""): unknown {
  if (typeof data === "string") {
    if (SKIP_PROPERTIES.test(property) || !/[A-Za-z]{2}/.test(data) || /^(https?:|\/|#)|^[a-z0-9]+([-/][a-z0-9]+)*$/.test(data)) return data;
    seen?.add(data);
    return words[data] ?? data;
  }
  if (Array.isArray(data)) return data.map((item) => translateData(item, words, seen, property));
  if (data && typeof data === "object") {
    return Object.fromEntries(Object.entries(data).map(([name, value]) => [name, translateData(value, words, seen, name)]));
  }
  return data;
}
