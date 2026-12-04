import type { Picture } from "@mtm/shared";

const file = (picture: Picture, width: number) => `/work/${picture.src}-${width}.webp`;

/**
 * A real picture in several widths, so each screen fetches only what it needs.
 * The static export has no image server, so the sizes are made ahead of time
 * (see scripts/make-project-images.mts).
 */
export default function Photo({ picture, sizes, eager }: { picture: Picture; sizes: string; eager?: boolean }) {
  const fallback = picture.widths.find((width) => width >= 960) ?? picture.widths[picture.widths.length - 1];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="photo"
      src={file(picture, fallback)}
      srcSet={picture.widths.map((width) => `${file(picture, width)} ${width}w`).join(", ")}
      sizes={sizes}
      width={picture.width}
      height={picture.height}
      alt={picture.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}
