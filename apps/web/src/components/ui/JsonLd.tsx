import { jsonLdText } from "@/lib/seo";

/** Facts about the page for search engines. It is data, never run as code. */
export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
