import type { CaseStudy } from "@mtm/shared";
import Photo from "@/components/ui/Photo";

/** The phone's opening: a deck that deals itself, inviting a swipe through the work. */
export default function SwipeIntro({ studies }: { studies: CaseStudy[] }) {
  const pictures = studies.flatMap((study) => (study.cover ? [study.cover] : [])).slice(0, 3);
  return (
    <div className="swipeIntro">
      <div className="swipeDeck" aria-hidden="true">
        {pictures.map((picture) => (
          <div key={picture.src} className="swipeCard">
            <Photo picture={picture} sizes="75vw" />
          </div>
        ))}
        <span className="swipeFinger" />
      </div>
      <p className="swipeTitle disp">
        Swipe through <em>the work.</em>
      </p>
      <p className="swipeText">One card, one story. Slide sideways and open the one that catches you.</p>
      <a className="btn" href="#projects">
        Start swiping <span aria-hidden="true">→</span>
      </a>
    </div>
  );
}
