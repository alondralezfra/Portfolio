import type { CSSProperties } from "react";
import type { Crop, Story } from "../model";
import { ui } from "../ui";

interface Props {
  story: Story;
}

/** A photo in its frame. `crop` chooses which part of the picture shows and how much it is magnified (see `Crop`). */
function Photo({ src, alt, crop }: { src: string | null; alt: string; crop?: Crop | undefined }) {
  if (!src) {
    // Placeholder until a real photo is added; hidden from assistive tech because it carries no information.
    return <div className="photo placeholder" aria-hidden="true">photo coming soon</div>;
  }
  const style: Record<string, string> = {};
  if (crop?.x !== undefined) style["--photo-x"] = `${crop.x}%`;
  if (crop?.y !== undefined) style["--photo-y"] = `${crop.y}%`;
  if (crop?.zoom !== undefined) style["--photo-zoom"] = String(crop.zoom);
  return (
    <span className="photo" style={style as CSSProperties}>
      <img src={`${import.meta.env.BASE_URL}${src}`} alt={alt} loading="lazy" />
    </span>
  );
}

/** "Our Story": the corkboard with the owner's note, hobbies, the Valley and photos. */
export function OurStory({ story }: Props) {
  return (
    <div className="story">
      <section className="owner" aria-labelledby="story-owner">
        <h2 id="story-owner" className="paper-label">{story.owner.heading}</h2>
        <div className="owner-layout">
          <div className="polaroid solo">
            <Photo src={story.owner.photo} alt={story.owner.photoAlt} crop={story.owner.crop} />
          </div>
          <div className="paper-wide">
            {story.owner.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p>
              <strong>{story.origin.heading}:</strong> {story.origin.text}
            </p>
          </div>
        </div>
      </section>

      <section className="hobbies" aria-labelledby="story-hobbies">
        <h2 id="story-hobbies" className="paper-label">{ui.story.hobbies}</h2>
        <ul className="polaroids">
          {story.hobbies.map((hobby) => (
            <li key={hobby.id} className="polaroid">
              <Photo src={hobby.photo} alt={hobby.photoAlt} crop={hobby.crop} />
              <div>
                <h3>{hobby.title}</h3>
                <p>{hobby.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="culture" aria-labelledby="story-culture">
        <h2 id="story-culture" className="paper-label">{story.culture.heading}</h2>
        <div className="paper-wide">
          {story.culture.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section className="photos" aria-labelledby="story-photos">
        <h2 id="story-photos" className="paper-label">{ui.story.photos}</h2>
        <ul className="polaroids">
          {story.photos.map((photo) => (
            <li key={photo.id} className="polaroid">
              <Photo src={photo.src} alt={photo.alt} crop={photo.crop} />
              <p>{photo.caption}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
