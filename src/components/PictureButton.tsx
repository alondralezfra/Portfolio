import type { ButtonHTMLAttributes } from "react";

/** The drawings a picture button can show (each is named in styles/art.css). */
export type Picture = "card-stack" | "switch-on" | "switch-off";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  picture: Picture;
}

/**
 * A button that is a little object on the counter (the stack of cards, the light switch): its drawing with a caption under
 * it. The drawing is decorative; the caption is the button's name, so it is always read out and always visible.
 */
export function PictureButton({ picture, children, type = "button", ...rest }: Props) {
  return (
    <button type={type} className="picture-btn" {...rest}>
      <span className="picture-btn-art" data-picture={picture} aria-hidden="true" />
      <span className="picture-btn-label">{children}</span>
    </button>
  );
}
