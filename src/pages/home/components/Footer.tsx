import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProjectCategories, useSiteSettings } from '../../../lib/cms';
import Icon from '../../../components/Icon';

const linkClass = 'text-xs text-hulma-brown/75 hover:text-hulma-green transition-colors cursor-pointer whitespace-nowrap';
const labelClass = 'text-[11px] md:text-xs font-semibold uppercase text-hulma-brown';

/** Copies text; falls back to a hidden textarea where the Clipboard API is unavailable (e.g. plain http). */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the fallback */
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

/**
 * The footer email. Hovering it (or tapping it on a phone) opens a small popover
 * with a "Copy" button that copies the address.
 */
function EmailActions({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close when tapping/clicking elsewhere or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(email);
    if (!ok) return;
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  const actionClass =
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] text-hulma-brown hover:bg-hulma-ghost transition-colors cursor-pointer whitespace-nowrap';

  return (
    <div
      ref={ref}
      className="relative inline-block mt-1.5"
      // Only a real mouse opens it on hover; touch opens it with a tap (and closes with a tap elsewhere).
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="text-xs text-hulma-brown/75 hover:text-hulma-green transition-colors cursor-pointer"
      >
        {email}
      </button>

      {/* Opens below the email (pt-2 is the hover bridge); above it would be clipped by the footer's rounded corner on phones */}
      <div
        className={`absolute top-full pt-2 z-20 right-0 lg:right-auto lg:left-0 transition-all duration-200 ${
          open ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-0.5 p-1 rounded-full bg-white shadow-[0_8px_24px_rgba(118,108,98,0.18)]">
          <button type="button" onClick={handleCopy} className={actionClass} aria-live="polite">
            <Icon name={copied ? 'check' : 'copy'} className={`text-sm ${copied ? 'text-hulma-green' : ''}`} />
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Footer() {
  const settings = useSiteSettings();
  const categories = [...useProjectCategories()].sort((a, b) => a.localeCompare(b));
  const socials = ([
    ['Facebook', settings.facebook, 'facebook'],
    ['Instagram', settings.instagram, 'instagram'],
    ['TikTok', settings.tiktok, 'tiktok'],
    ['LinkedIn', settings.linkedin, 'linkedin'],
  ] as const).filter(([, href]) => href);

  const rows: { label: string; links: { text: string; href: string }[] }[] = [
    {
      label: 'Menu',
      links: [
        { text: 'Products', href: '/coming-soon' },
        { text: 'Get Inspired', href: '/projects' },
        { text: 'About', href: '/about' },
        { text: 'Fiberglass', href: '/fiberglass' },
        { text: 'FAQs', href: '/faqs' },
      ],
    },
    {
      label: 'Products',
      links: ['Material Look', 'Series', 'Form', 'Color'].map((text) => ({ text, href: '/coming-soon' })),
    },
    {
      label: 'Projects',
      links: categories.map((cat) => ({ text: cat, href: `/projects?category=${encodeURIComponent(cat)}` })),
    },
  ];

  return (
    <footer id="about" className="smooth-top bg-[#EDEBE6] pt-12 md:pt-16 pb-6">
      {/* Same box as the nav bar's contents (max-w-7xl, 16px container + 24px pill
          padding), so the footer's edges line up with the logo and Contact button. */}
      <div className="max-w-7xl mx-auto px-10">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8 lg:gap-10">
          {/* Logo + contact */}
          <div className="flex items-start justify-between lg:justify-start gap-6 lg:gap-12">
            <a href="/" className="flex-shrink-0 cursor-pointer">
              <img
                src="/images/a8afafe632f6fe43b8ba47586ff5e10a.webp"
                alt="HULMA - Your Vision, Our Craft"
                className="w-[124px] md:w-[190px] aspect-[1035/286] object-cover"
              />
            </a>
            <div className="text-right lg:text-left">
              <p className="text-xs font-semibold text-hulma-brown">Get In Touch:</p>
              <EmailActions email={settings.email} />
              {/* 16px row, 10px below the email: on desktop this puts the icons on the
                  same line as the PROJECTS row on the right. */}
              <div className="mt-2.5 h-4 flex items-center justify-end lg:justify-start gap-4">
                {socials.map(([label, href, icon]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    aria-label={label}
                    className="press flex items-center text-base text-hulma-brown/80 transition-colors duration-300 hover:text-hulma-green cursor-pointer"
                  >
                    <Icon name={icon} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Link rows */}
          <div className="grid grid-cols-[auto_1fr] gap-x-6 md:gap-x-12 gap-y-3 items-baseline">
            {rows.map((row) => (
              <div key={row.label} className="contents">
                <span className={labelClass}>{row.label}</span>
                <div className="flex flex-wrap gap-x-5 md:gap-x-6 gap-y-1.5">
                  {row.links.map((l) => (
                    <a key={l.text} href={l.href} className={linkClass}>
                      {l.text}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 md:mt-10 pt-5 border-t border-hulma-taupe/60 flex flex-col-reverse sm:flex-row items-center justify-between gap-2 text-[11px] text-hulma-brown/50">
          <p>
            Website by{' '}
            <a
              href="https://hunacreatives.com"
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="hover:text-hulma-green transition-colors cursor-pointer"
            >
              Huna Creatives
            </a>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 md:gap-x-8">
            {/* Sign-in for the Hulma team; only accounts on the admin list get past it. */}
            <Link
              to="/admin/login"
              rel="nofollow"
              className="inline-flex items-center gap-1 hover:text-hulma-green transition-colors cursor-pointer"
            >
              <Icon name="lock" className="text-[10px]" />
              Team Portal
            </Link>
            {/* No privacy page exists yet; make this a link once it does. */}
            <span>Privacy Notice</span>
            <span>{new Date().getFullYear()} Hulma. All Rights Reserved.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
