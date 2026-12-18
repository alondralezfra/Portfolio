import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

interface Look {
  /** A smaller button, for one that has to fit beside text. */
  small?: boolean;
}

const className = (small: boolean | undefined) => (small ? "btn small" : "btn");

/** The cafe's button: every button on the site is this one drawn button (styles/buttons.css), so they can never drift apart. */
export function Button({ small, type = "button", ...rest }: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={className(small)} {...rest} />;
}

/** A link that looks like the same button. It opens in a new tab, so callers say so in its text for screen readers. */
export function LinkButton({ small, ...rest }: Look & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a className={className(small)} target="_blank" rel="noopener noreferrer" {...rest} />;
}
