import type { ReactNode } from "react";
import { contactConfig, cvFile } from "@/config/site";
import { socialLinks, type SocialId } from "@/lib/contact/channels";

/**
 * Each profile has its own mark and its own way of waking up on hover. The marks
 * are simple drawings on a 24 unit grid.
 */
const MARKS: Record<SocialId, ReactNode> = {
  // A camera whose lens turns while a warm gradient spins behind it.
  instagram: (
    <svg viewBox="0 0 24 24">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle className="lens" cx="12" cy="12" r="4" />
      <circle className="flash" cx="16.9" cy="7.1" r="1.1" />
    </svg>
  ),
  // Two people who connect: a line joins new points around the letters.
  linkedin: (
    <svg viewBox="0 0 24 24">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path className="letters" d="M8 10.8V16.5M8 7.6v.1M11.8 16.5v-5.7M11.8 13.2c0-1.5 1-2.5 2.4-2.5s2.2 1 2.2 2.6v3.2" />
    </svg>
  ),
  // A phone that rings, with a message on its way.
  whatsapp: (
    <svg viewBox="0 0 24 24">
      <path className="bubble" d="M3.5 20.5l1.3-4.2a8.6 8.6 0 1 1 3.2 3.1z" />
      <path
        className="phone"
        d="M9.2 7.9c.3-.2.8-.2 1 .2l.9 2c.1.3 0 .5-.2.8l-.5.6c.7 1.5 1.9 2.7 3.4 3.4l.6-.6c.2-.2.5-.3.8-.2l2 .9c.3.2.4.6.2 1-.5.9-1.5 1.5-2.5 1.3-3.4-.7-6.1-3.4-6.8-6.8-.2-1 .3-2 1.1-2.6z"
      />
    </svg>
  ),
  // A ball that bounces and spins.
  dribbble: (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8.6" />
      <path d="M8.6 4.1c3 4 5.3 8.9 6.5 15.9M3.5 11c5.4.2 11.4-.9 14.6-5M5.9 18.2c2.9-4.5 8.4-6.6 14.6-5.2" />
    </svg>
  ),
  // A card that flips to show the other side.
  behance: (
    <svg viewBox="0 0 24 24">
      <path d="M3 6.5h4.6a2.6 2.6 0 0 1 0 5.2H3zM3 11.7h5a2.9 2.9 0 0 1 0 5.8H3z" />
      <path d="M14.2 14.2h6.8c0-2.2-1.4-3.7-3.4-3.7s-3.5 1.6-3.5 3.6 1.5 3.5 3.6 3.5c1.4 0 2.5-.6 3-1.6M15.4 7.6h4.4" />
    </svg>
  ),
};

/** Extra pieces some effects need. */
const EXTRAS: Partial<Record<SocialId, ReactNode>> = {
  linkedin: (
    <span className="nodes" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  ),
  whatsapp: (
    <span className="typing" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  ),
};

/** A sheet whose arrow drops into the tray. */
const CV_MARK = (
  <svg viewBox="0 0 24 24">
    <path className="sheet" d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />
    <path className="drop" d="M12 10.5v5.5M9.5 13.8l2.5 2.5 2.5-2.5" />
    <path className="tray" d="M9 18.6h6" />
  </svg>
);

/** The last mark in the row downloads the CV. */
function CvDownload() {
  const content = (
    <>
      <span className="socialFace" aria-hidden="true">
        <span className="socialFill" />
        {CV_MARK}
      </span>
      <span className="socialName" aria-hidden="true">
        {cvFile.href ? "Download CV" : "CV · soon"}
      </span>
    </>
  );
  return cvFile.href ? (
    <a className="socialItem cv" href={cvFile.href} download={cvFile.downloadName} aria-label="Download CV (PDF)" data-magnetic>
      {content}
    </a>
  ) : (
    <button type="button" className="socialItem cv" aria-disabled="true" aria-label="CV download coming soon" data-magnetic>
      {content}
    </button>
  );
}

export default function SocialDock() {
  return (
    <ul className="social" aria-label="MTM elsewhere, and the CV">
      {socialLinks(contactConfig).map((item) => {
        const content = (
          <>
            <span className="socialFace" aria-hidden="true">
              <span className="socialFill" />
              {MARKS[item.id]}
            </span>
            {EXTRAS[item.id]}
            <span className="socialName" aria-hidden="true">
              {item.href ? item.label : `${item.label} · soon`}
            </span>
          </>
        );
        return (
          <li key={item.id}>
            {item.href ? (
              <a className={`socialItem ${item.id}`} href={item.href} target="_blank" rel="me noopener noreferrer" aria-label={item.label} data-magnetic>
                {content}
              </a>
            ) : (
              // The profile address comes later; until then the mark says so.
              <button type="button" className={`socialItem ${item.id}`} aria-disabled="true" aria-label={`${item.label}, link coming soon`} data-magnetic>
                {content}
              </button>
            )}
          </li>
        );
      })}
      <li>
        <CvDownload />
      </li>
    </ul>
  );
}
