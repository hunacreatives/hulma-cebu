/** A short project video, shown as the last slide of the project's gallery. */
export interface ProjectVideo {
  src: string;
  /** Still frame shown while the video loads. */
  poster: string;
  caption?: string;
}

/** Videos by the project's web address. Files live in public/videos. */
export const PROJECT_VIDEOS: Record<string, ProjectVideo> = {
  dosage: {
    src: '/videos/dosage-fiberglass-rocks.mp4',
    poster: '/videos/dosage-fiberglass-rocks-poster.webp',
    caption: 'The Rocks Up Close',
  },
  'happy-play-cafe-robinsons-galleria': {
    src: '/videos/happy-play-cafe-robinsons-slide.mp4',
    poster: '/videos/happy-play-cafe-robinsons-slide-poster.webp',
    caption: 'A Walk Around the Slide',
  },
  'happy-play-cafe-sm-jmall': {
    src: '/videos/happy-play-cafe-sm-jmall-slide.mp4',
    poster: '/videos/happy-play-cafe-sm-jmall-slide-poster.webp',
    caption: 'The Wave Slide in the Play Area',
  },
  'jpark-island-resort-waterpark': {
    src: '/videos/jpark-island-waterpark.mp4',
    poster: '/videos/jpark-island-waterpark-poster.webp',
    caption: 'A Walk Around the Resort',
  },
};
