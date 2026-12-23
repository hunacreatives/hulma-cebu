import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';

/**
 * White pill call-to-action: heading + one line of text on the left, a light
 * "Inquire Now ›" button on the right. Used on the homepage and the Projects
 * page. From sm up it uses the nav bar's side padding (so the text lines up with
 * the logo) with roomier top and bottom padding.
 * On phones it stacks and becomes a rounded card.
 */
export default function CtaPill({
  title,
  subtitle,
  to = '/contact',
  buttonLabel = 'Inquire Now',
  className = '',
  style,
}: {
  title: string;
  subtitle: string;
  to?: string;
  buttonLabel?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`glow flex flex-col sm:flex-row items-center sm:justify-between gap-4 px-6 py-7 sm:py-6 rounded-[32px] sm:rounded-full bg-white text-center sm:text-left shadow-[0_8px_32px_rgba(118,108,98,0.08)] ${className}`}
      style={style}
    >
      <div>
        <h2 className="text-lg md:text-xl font-serif font-black text-hulma-brown leading-none md:leading-none">
          {title}
        </h2>
        <p className="mt-1 text-[11px] md:text-xs leading-none md:leading-none text-hulma-brown">{subtitle}</p>
      </div>
      <Link
        to={to}
        className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-hulma-taupe/30 text-hulma-brown text-[11px] md:text-xs whitespace-nowrap hover:bg-hulma-brown hover:text-white transition duration-300 press"
      >
        {buttonLabel}
        <svg
          viewBox="0 0 16 16"
          className="w-3.5 h-3.5 transition-transform duration-500 group-hover:translate-x-1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </Link>
    </div>
  );
}
