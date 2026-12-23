import { useSiteSettings } from '../../../lib/cms';
import Icon, { type IconName } from '../../../components/Icon';
import { PILL, SOFT } from '../../about/components/ui';

const ICON_CHIP =
  'w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-[#F1F0EE] text-hulma-brown shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex-shrink-0 transition-colors duration-300';

/** Left column of the contact page: intro, contact details and socials. */
export default function ContactInfo() {
  const settings = useSiteSettings();
  const mapQuery = encodeURIComponent(settings.mapQuery || settings.address);

  const details: { icon: IconName; text: string; href: string; external?: boolean }[] = [
    { icon: 'mail', text: settings.email, href: `mailto:${settings.email}` },
    { icon: 'phone', text: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, '')}` },
    { icon: 'map-pin', text: settings.address, href: `https://maps.google.com/?q=${mapQuery}`, external: true },
  ];

  const socials = ([
    ['Facebook', settings.facebook, 'facebook'],
    ['Instagram', settings.instagram, 'instagram'],
    ['TikTok', settings.tiktok, 'tiktok'],
    ['LinkedIn', settings.linkedin, 'linkedin'],
  ] as const).filter(([, href]) => href);

  return (
    <div className="flex flex-col h-full">
      <span className={`self-start ${PILL}`}>
        Get in Touch
      </span>

      <h1 className="mt-4 text-[32px] sm:text-4xl md:text-[46px] lg:text-[clamp(30px,calc((100vw-112px)/29),40px)] lg:whitespace-nowrap font-serif font-black text-hulma-brown leading-tight text-balance">
        Let&apos;s bring your vision to life.
      </h1>
      <p className={`mt-3 max-w-md text-[13px] md:text-sm font-normal leading-relaxed ${SOFT}`}>
        Whether you&apos;re working on a big project or a small one,
        <br />
        we&apos;re here to help bring your ideas to life.
      </p>

      <ul className="mt-10 lg:mt-16 short:mt-10 mb-8 space-y-4">
        {details.map((d) => (
          <li key={d.icon}>
            <a
              href={d.href}
              {...(d.external && { target: '_blank', rel: 'noopener noreferrer nofollow' })}
              className="group inline-flex items-center gap-4 md:gap-5 cursor-pointer"
            >
              <span className={`${ICON_CHIP} group-hover:bg-hulma-brown group-hover:text-white`}>
                <Icon name={d.icon} className="text-[15px]" />
              </span>
              <span className="text-[15px] text-[#3B3C3C] transition-colors duration-300 group-hover:text-hulma-brown">
                {d.text}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {socials.length > 0 && (
        <div className="mt-2 lg:mt-auto pt-7 border-t border-[#ECEBE8] flex items-center gap-3">
          {socials.map(([label, href, icon]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label={label}
              className={`press ${ICON_CHIP} text-[14px] hover:bg-hulma-brown hover:text-white cursor-pointer`}
            >
              <Icon name={icon} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
