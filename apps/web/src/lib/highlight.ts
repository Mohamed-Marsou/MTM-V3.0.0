/** Colours the selectors and property names of a short CSS sample. */
export interface Segment {
  text: string;
  kind?: "selector" | "property";
}

export function highlightCss(code: string): Segment[][] {
  return code.split("\n").map((line) => {
    const selector = /^(\s*)([^{}\s][^{}]*?)(\s*\{\s*)$/.exec(line);
    if (selector) {
      const [, indent, name, brace] = selector;
      return [{ text: indent }, { text: name, kind: "selector" as const }, { text: brace }].filter((part) => part.text);
    }
    const property = /^(\s*)([-\w]+)(\s*:.*)$/.exec(line);
    if (property) {
      const [, indent, name, rest] = property;
      return [{ text: indent }, { text: name, kind: "property" as const }, { text: rest }].filter((part) => part.text);
    }
    return [{ text: line }];
  });
}
