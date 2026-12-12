import type { ArticleBlock, ArticlePart } from "@mtm/shared";
import Link from "next/link";
import type { CSSProperties } from "react";
import CopyButton from "@/components/ui/CopyButton";
import { highlightCss } from "@/lib/highlight";
import Checklist from "./Checklist";
import ContrastChecker from "./ContrastChecker";

/**
 * Inside a paragraph, "**bold**" and "[text](https://address)" or "[text](/site/path/)" are understood.
 * Nothing else is: the text is never turned into HTML. A site path gets the language prefix from Next's basePath.
 */
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https:\/\/|\/)[^)\s]+\))/g;

function Inline({ text }: { text: string }) {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return part;
    const [, label, href] = link as unknown as [string, string, string];
    return href.startsWith("https://") ? (
      <a key={index} href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    ) : (
      <Link key={index} href={href}>
        {label}
      </Link>
    );
  });
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "paragraph":
      return <p>
          <Inline text={block.text} />
        </p>;
    case "layers":
      return (
        <figure className="arFigure">
          <ol className="arLayers">
            {block.items.map((layer) => (
              <li key={layer.color} style={{ "--c": layer.color } as CSSProperties}>
                <b>{layer.name}</b>
                <code>{layer.color}</code>
              </li>
            ))}
          </ol>
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    case "contrast":
      return <ContrastChecker sample={block.sample} presets={block.presets} caption={block.caption} />;
    case "swatches":
      return (
        <figure className="arFigure arCalm">
          {block.rows.map((row) => (
            <div key={row.label}>
              <b>{row.label}</b>
              {row.colors.map((color) => (
                <span key={color} style={{ "--c": color } as CSSProperties} role="img" aria-label={color} />
              ))}
            </div>
          ))}
        </figure>
      );
    case "code":
      return (
        <figure className="arCode">
          <figcaption>
            <span>{block.filename}</span>
            <CopyButton text={block.code} label="Copy" className="arCopy" />
          </figcaption>
          <pre tabIndex={0} aria-label={`Code in ${block.filename}`}>
            <code>
              {highlightCss(block.code).map((line, index) => (
                <span key={index}>
                  {line.map((part, at) =>
                    part.kind === "selector" ? <i key={at}>{part.text}</i> : part.kind === "property" ? <b key={at}>{part.text}</b> : part.text,
                  )}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </figure>
      );
    case "checklist":
      return <Checklist title={block.title} items={block.items} done={block.done} />;
  }
}

/** A post's text: headed sections and pull quotes. */
export default function ArticleBody({ parts }: { parts: ArticlePart[] }) {
  return parts.map((part) =>
    part.type === "quote" ? (
      <blockquote key={part.text} className="arQuote disp">
        <p>
          {part.text} <em>{part.accent}</em>
        </p>
      </blockquote>
    ) : (
      <section key={part.id} id={part.id}>
        <h2 className="disp">{part.title}</h2>
        {part.blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </section>
    ),
  );
}
