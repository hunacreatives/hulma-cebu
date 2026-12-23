import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GalleryImage, ProjectVideo } from '../../../lib/cms';
import Icon from '../../../components/Icon';

interface Props {
  images: GalleryImage[];
  /** Shown as the last slide when the project has one. */
  video?: ProjectVideo;
  projectName: string;
}

/** One slide: a photo, or a video (src is then its still frame). */
type Slide = GalleryImage & { video?: string };

/**
 * Thumbnail rail + main photo. The rail runs down the left on desktop and
 * along the bottom on smaller screens. Tapping the main photo opens it full
 * screen; on phones it also swipes. A video plays muted on a loop in place,
 * and with sound and controls full screen.
 */
export default function ProjectGallery({ images: photos, video, projectName }: Props) {
  const images: Slide[] = useMemo(
    () => (video ? [...photos, { src: video.poster, video: video.src, caption: video.caption }] : photos),
    [photos, video],
  );
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const count = images.length;
  const railRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Only the slide on show plays; it pauses while the full-screen view is open.
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && !lightbox) v.play().catch(() => {});
      else v.pause();
    });
  }, [active, lightbox, images]);

  const go = useCallback(
    (i: number) => setActive(((i % count) + count) % count),
    [count]
  );

  // Keep the active thumbnail in view inside the rail (rail only, not the page).
  useEffect(() => {
    const rail = railRef.current;
    const thumb = rail?.children[active] as HTMLElement | undefined;
    if (!rail || !thumb) return;
    const vertical = rail.scrollHeight > rail.clientHeight;
    if (vertical) {
      const top = thumb.offsetTop - (rail.clientHeight - thumb.offsetHeight) / 2;
      rail.scrollTo({ top, behavior: 'smooth' });
    } else {
      const left = thumb.offsetLeft - (rail.clientWidth - thumb.offsetWidth) / 2;
      rail.scrollTo({ left, behavior: 'smooth' });
    }
  }, [active]);

  // In the viewer, arrows stop at the first and last slide (like apple.com).
  const step = useCallback(
    (dir: number) => setActive((a) => Math.min(count - 1, Math.max(0, a + dir))),
    [count]
  );

  // The viewer's video plays (with sound) only while its slide is on show.
  const lightboxVideos = useRef<(HTMLVideoElement | null)[]>([]);
  useEffect(() => {
    if (!lightbox) return;
    lightboxVideos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) v.play().catch(() => {});
      else v.pause();
    });
  }, [lightbox, active]);

  useEffect(() => {
    if (!lightbox) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, step]);

  if (count === 0) return null;

  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  };
  const onLightboxTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  };

  return (
    <>
      <div className="flex flex-col-reverse lg:flex-row gap-2.5 lg:gap-3">
        {/* Thumbnail rail */}
        {count > 1 && (
          <div className="relative lg:w-[88px] xl:w-[100px] flex-shrink-0">
            <div
              ref={railRef}
              className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto lg:absolute lg:inset-0 no-scrollbar"
            >
              {images.map((img, i) => (
                <button
                  key={img.src + i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={img.video ? 'Play video' : `Show photo ${i + 1}`}
                  aria-current={i === active}
                  className={`relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 lg:w-full lg:h-auto lg:aspect-square rounded-xl overflow-hidden cursor-pointer transition-opacity duration-300 ${
                    i === active ? 'opacity-100' : 'opacity-55 hover:opacity-90'
                  }`}
                >
                  <img
                    src={img.src}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {img.video && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-7 h-7 flex items-center justify-center rounded-full bg-black/35 backdrop-blur-sm text-white">
                        <Icon name="play" className="text-[11px] translate-x-[1px]" strokeWidth={0} fill="currentColor" />
                      </span>
                    </span>
                  )}
                  {i === active && (
                    <span className="absolute inset-0 rounded-xl ring-2 ring-inset ring-white/90" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Main photo */}
        <div
          className="relative flex-1 aspect-[4/5] sm:aspect-[4/3] lg:aspect-[4/5] lg:max-h-[calc(100svh-8.5rem)] lg:min-h-[420px] rounded-3xl overflow-hidden bg-hulma-taupe/20 cursor-zoom-in"
          onClick={() => setLightbox(true)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {images.map((img, i) =>
            img.video ? (
              <video
                key={img.video}
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                src={img.video}
                poster={img.src}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={img.caption || `${projectName} video`}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  i === active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <img
                key={img.src + i}
                src={img.src}
                alt={img.alt || img.caption || `${projectName} photo ${i + 1}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  i === active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ),
          )}

          {images[active]?.video && (
            <span className="pointer-events-none absolute top-4 left-4 md:top-5 md:left-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-sm text-white text-[10px] md:text-[11px] tracking-wide">
              <Icon name="play" className="text-[9px]" strokeWidth={0} fill="currentColor" />
              Watch with sound
            </span>
          )}

          {count > 1 && (
            <div
              className="absolute bottom-4 md:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-2 rounded-full bg-black/10 backdrop-blur-sm"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className={`h-1.5 rounded-full bg-white cursor-pointer transition-all duration-500 ${
                    i === active ? 'w-8 md:w-12' : 'w-1.5 opacity-60 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full-screen view, rendered on <body> so the page's fade-in transform can't trap it inside the column */}
      {lightbox && createPortal(
        // Apple-style viewer: the page dims and the media opens in a white card
        // that slides left and right.
        <div
          className="fixed inset-0 z-[9999] bg-black/45 flex items-center justify-center p-3 md:p-8 animate-fade-in-fast"
          onClick={() => setLightbox(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${projectName} gallery`}
            className="lb-card relative w-full max-w-[1040px] bg-white rounded-[24px] md:rounded-[28px] shadow-[0_30px_80px_rgba(0,0,0,0.25)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onLightboxTouchEnd}
          >
            <div className="flex justify-end px-5 pt-5 md:px-8 md:pt-7">
              <button
                type="button"
                onClick={() => setLightbox(false)}
                aria-label="Close"
                className="shrink-0 w-9 h-9 md:w-11 md:h-11 flex items-center justify-center rounded-full bg-[#E8E8ED] text-[#3B3C3C] hover:bg-[#DCDCE1] transition-colors cursor-pointer"
              >
                <Icon name="x" className="text-lg md:text-xl" strokeWidth={2.25} />
              </button>
            </div>

            {/* Slides sit side by side; the row moves to the one on show. The arrows sit in the gutters either side. */}
            <div className="relative mt-4 md:mt-6 px-12 md:px-20">
            {count > 1 &&
              [
                { dir: -1, icon: 'chevron-left' as const, label: 'Previous', off: active === 0, side: 'left-1.5 md:left-5' },
                { dir: 1, icon: 'chevron-right' as const, label: 'Next', off: active === count - 1, side: 'right-1.5 md:right-5' },
              ].map((b) => (
                <button
                  key={b.dir}
                  type="button"
                  onClick={() => step(b.dir)}
                  disabled={b.off}
                  aria-label={b.label}
                  className={`absolute top-1/2 -translate-y-1/2 z-10 ${b.side} w-9 h-9 md:w-11 md:h-11 flex items-center justify-center rounded-full bg-[#E8E8ED] text-[#3B3C3C] hover:bg-[#DCDCE1] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default disabled:hover:bg-[#E8E8ED]`}
                >
                  <Icon name={b.icon} className="text-xl md:text-2xl" strokeWidth={2} />
                </button>
              ))}
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-[650ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
                style={{ transform: `translateX(-${active * 100}%)` }}
              >
                {images.map((img, i) => (
                  <figure
                    key={(img.video ?? img.src) + i}
                    aria-hidden={i !== active}
                    className="w-full shrink-0 h-[50vh] md:h-[64vh] flex items-center justify-center"
                  >
                    {img.video ? (
                      <video
                        ref={(el) => {
                          lightboxVideos.current[i] = el;
                        }}
                        src={img.video}
                        poster={img.src}
                        controls
                        playsInline
                        preload={i === active ? 'auto' : 'none'}
                        className="max-w-full max-h-full object-contain rounded-[16px] md:rounded-[18px] bg-black"
                      />
                    ) : (
                      <img
                        src={img.src}
                        alt={img.alt || img.caption || `${projectName} photo ${i + 1}`}
                        loading={Math.abs(i - active) <= 1 ? 'eager' : 'lazy'}
                        draggable={false}
                        className="max-w-full max-h-full object-contain rounded-[16px] md:rounded-[18px]"
                      />
                    )}
                  </figure>
                ))}
              </div>
            </div>
            </div>

            <div className="px-5 pt-4 pb-5 md:px-10 md:pt-5 md:pb-8">
              <p className="text-center text-[13px] md:text-[15px] text-[#3B3C3C]">
                <span className="font-semibold">{images[active].caption || (images[active].video ? 'Video' : 'Photo')}</span>
                <span className="text-[#86868B]"> · {active + 1} of {count}</span>
              </p>
            </div>
          </div>
        </div>
      , document.body)}
    </>
  );
}
