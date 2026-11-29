import React, { useEffect, useRef, useState } from 'react';
import { TechnicalInfoFooter } from './TechnicalInfoFooter';
import type { SitePage } from './Navbar';
import { useProximitySnap } from '../hooks/useProximitySnap';
import { getRequiredSupabaseAssetUrl } from '../assets/images';
import homeVideoPoster from '../assets/Video Posters/website-video-optimized.webp';
import woodNextToLogo from '../assets/Home Images/WOOD NEXT TO TITLE LOGO NO BACKGROUND.webp';
import homePageLogo from '../assets/Trianglwood.png';
import clickSystemLogo from '../assets/Titles/CLICK SYSTEM LOGO NO BACKGROUND.webp';
import uvSurfaceLogo from '../assets/Titles/UV SURFACE LOGO NO BACKGROUND.webp';
import precisionPoster from '../assets/Video Posters/VIDEO-PRECISION-IN-EVERY-FIT.webp';
import balancePoster from '../assets/Video Posters/BALANCE-IN-EVERY-LAYER.webp';
import connectionPoster from '../assets/Video Posters/A-CONNECTION-YOU-CAN-TRUST.webp';
import togetherPoster from '../assets/Video Posters/MADE-TO-COME-TOGETHER.webp';
import continuousPoster from '../assets/Video Posters/ONE-CONTINUOUS-SURFACE.webp';
import finishPoster from '../assets/Video Posters/A-FINISH-MADE-WITH-CARE.webp';
import beautyPoster from '../assets/Video Posters/BEAUTY-THAT-LASTS.webp';
import grainPoster from '../assets/Video Posters/EVERY-GRAIN-HAS-A-STORY.webp';
import lifePoster from '../assets/Video Posters/FOR-THE-LIFE-YOU-LIVE.webp';

interface HomePageProps {
  onOpenSpecs: () => void;
  onOpenSustainability: () => void;
  onOpenSampleModal: () => void;
  onOpenArchitectPortal: () => void;
  onNavigate: (page: SitePage) => void;
}

interface HomeStory {
  title: string;
  description: string;
  video: string;
  videoPoster: string;
  image: string;
  imageAlt: string;
  logo: string;
}

const clickSystemStories: HomeStory[] = [
  {
    title: 'PRECISION IN EVERY FIT',
    description:
      'Every plank is carefully machined to meet the next with accuracy, creating a beautifully aligned floor where every detail finds its place.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/VIDEO PRECISION IN EVERY FIT.mp4'),
    videoPoster: precisionPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/VIDEO ONE PLANK LINE ART.png'),
    imageAlt: 'Precision-machined engineered wood floorboards',
    logo: clickSystemLogo,
  },
  {
    title: 'BALANCE IN EVERY LAYER',
    description:
      "Wood has a natural character and movement. By arranging each layer in alternating grain directions, we create a carefully balanced construction that helps maintain the floor's dimensional stability over time.",
    video: getRequiredSupabaseAssetUrl('Home/Videos/BALANCE IN EVERY LAYER.mp4'),
    videoPoster: balancePoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/VIDEO CLICK SYSTEM LINE ART.png'),
    imageAlt: 'Engineered wood layers arranged for stability',
    logo: clickSystemLogo,
  },
  {
    title: 'A CONNECTION YOU CAN TRUST',
    description:
      'The TRIANGLE WOOD Click System™ brings each board securely together, creating a dependable connection designed to stay beautifully in place.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/A CONNECTION YOU CAN TRUST.mp4'),
    videoPoster: connectionPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/VIDEO FINGERS CLICK.png'),
    imageAlt: 'Wood flooring boards arranged to show their connection',
    logo: clickSystemLogo,
  },
  {
    title: 'MADE TO COME TOGETHER',
    description:
      'Thoughtfully engineered profiles make installation smoother and more consistent, allowing each plank to find its place with ease.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/MADE TO COME TOGETHER.mp4'),
    videoPoster: togetherPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/VIDEO CLOCK LINE ART.png'),
    imageAlt: 'Engineered wood flooring during installation',
    logo: clickSystemLogo,
  },
  {
    title: 'ONE CONTINUOUS SURFACE',
    description:
      'As each plank meets the next, individual pieces become one harmonious surface, bringing a natural sense of flow and continuity to your space.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/ONE CONTINUOUS SURFACE.mp4'),
    videoPoster: continuousPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/VIDEO ONE SOLID SURFACE LINE ART.png'),
    imageAlt: 'A continuous surface of engineered wood floorboards',
    logo: clickSystemLogo,
  },
];

const uvSurfaceStories: HomeStory[] = [
  {
    title: 'A FINISH\nMADE WITH CARE',
    description:
      'We give every floor the attention it deserves, using European UV curing technology to create the smooth, consistent finish of TRIANGLE WOOD UV Surface™.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/A FINISH MADE WITH CARE.mp4'),
    videoPoster: finishPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/A FINISH MADE WITH CARE.webp'),
    imageAlt: 'Wood flooring treated by a UV finishing machine',
    logo: uvSurfaceLogo,
  },
  {
    title: 'BEAUTY THAT LASTS',
    description:
      "We want you to enjoy the beauty of your wood for years to come, and that's why TRIANGLE WOOD UV Surface™ gives it the care and protection it deserves.",
    video: getRequiredSupabaseAssetUrl('Home/Videos/BEAUTY THAT LASTS.mp4'),
    videoPoster: beautyPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/BEAUTY THAT LASTS.webp'),
    imageAlt: 'UV-cured finish applied to a wood floor',
    logo: uvSurfaceLogo,
  },
  {
    title: 'EVERY GRAIN HAS A STORY',
    description:
      'It is the natural color, the grain and the little details that make you fall in love with wood, and TRIANGLE WOOD UV Surface™ helps preserve the character that makes each floor special.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/EVERY GRAIN HAS A STORY.mp4'),
    videoPoster: grainPoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/EVERY GRAIN HAS A STORY.webp'),
    imageAlt: 'Natural character and grain in a wood floor',
    logo: uvSurfaceLogo,
  },
  {
    title: 'FOR THE LIFE YOU LIVE',
    description:
      'From busy mornings to evenings with family and friends, TRIANGLE WOOD UV Surface™ helps your floors stand up to everyday wear, so you can simply enjoy living in your space.',
    video: getRequiredSupabaseAssetUrl('Home/Videos/FOR THE LIFE YOU LIVE.mp4'),
    videoPoster: lifePoster,
    image: getRequiredSupabaseAssetUrl('Home/Images/FOR THE LIFE YOU LIVE.webp'),
    imageAlt: 'Everyday care of an engineered wood floor',
    logo: uvSurfaceLogo,
  },
];

interface StorySectionProps {
  eyebrow: string;
  story: HomeStory;
  onOpenSampleModal: () => void;
}

interface StoryArtworkProps {
  image: string;
  imageAlt: string;
}

const StoryArtwork: React.FC<StoryArtworkProps> = ({ image, imageAlt }) => (
  <img
    src={image}
    alt={imageAlt}
    loading="lazy"
    decoding="async"
    className="min-h-0 w-full flex-1 object-contain py-4 sm:py-8"
  />
);

const StoryVideoSection: React.FC<StorySectionProps> = ({ story }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [posterLoaded, setPosterLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting) setShouldLoad(true);
      setIsVisible(entry.isIntersecting);
    }, { rootMargin: '300px', threshold: 0.25 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad || !isVisible || !posterLoaded) {
      video?.pause();
      return;
    }
    void video.play().catch((error: unknown) => {
      console.error(`Unable to play the ${story.title} video.`, error);
    });
  }, [isVisible, posterLoaded, shouldLoad, story.title]);

  return (
  <section ref={sectionRef} className="proximity-snap-section relative h-[100svh] min-h-[100svh] w-full overflow-hidden bg-white">
    <img
      src={story.videoPoster}
      alt=""
      aria-hidden="true"
      loading="lazy"
      fetchPriority="low"
      decoding="async"
      onLoad={() => setPosterLoaded(true)}
      className="absolute inset-0 z-0 h-full w-full object-cover"
    />
    <video
      ref={videoRef}
      src={shouldLoad && posterLoaded ? story.video : undefined}
      loop
      muted
      playsInline
      preload="none"
      onPlaying={() => setVideoReady(true)}
      onWaiting={() => setVideoReady(false)}
      aria-label={`${story.title} video`}
      className={`absolute inset-0 z-10 h-full w-full bg-white object-cover transition-opacity duration-300 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
    />
    <div className="absolute inset-0 z-20 bg-black/15" />
    <img
      src={story.logo}
      alt=""
      aria-hidden="true"
      className="absolute left-1/2 top-1/2 z-30 w-[72%] max-w-4xl -translate-x-1/2 -translate-y-1/2"
    />
  </section>
  );
};

const StorySection: React.FC<StorySectionProps> = ({
  eyebrow,
  story,
  onOpenSampleModal,
}) => (
  <section className="proximity-snap-section grid h-[100svh] min-h-[100svh] w-full grid-rows-[minmax(0,0.65fr)_minmax(0,1.35fr)] overflow-hidden bg-white lg:grid-rows-1 lg:grid-cols-2">
    <div className="flex min-h-0 flex-col justify-center overflow-hidden px-4 py-0 sm:px-12 lg:px-[12%]">
      <span className="text-[0.65rem] font-light uppercase tracking-[0.22em] text-[#8b7252] sm:text-xs">
        TW PREMIUM {eyebrow === 'CLICK SYSTEM™' ? 'ENGINEERED WOOD FLOOR' : 'CURED WOOD FLOOR'}
        {eyebrow === 'UV SURFACE™' ? ' · UV SURFACE™' : ''}
      </span>
      <h2 className="max-w-xl whitespace-pre-line text-2xl font-semibold leading-[1.05] tracking-[0.04em] text-[#171717] sm:text-4xl lg:text-5xl">
        {story.title}
      </h2>
      <p className="mt-0 max-w-xl overflow-hidden text-sm font-light leading-relaxed text-[#4b5563] sm:mt-2 sm:text-xl sm:leading-8 lg:text-2xl">
          {story.description}
      </p>
    </div>

    <div className="flex min-h-0 -translate-y-12 flex-col items-center overflow-hidden px-3 pb-1 sm:px-12 sm:pb-10 lg:translate-y-0 lg:justify-center lg:px-[8%] lg:py-10">
      <StoryArtwork
        image={story.image}
        imageAlt={story.imageAlt}
      />
      <button
        type="button"
        onClick={onOpenSampleModal}
        className="mt-1 w-full max-w-2xl shrink-0 bg-[#171717] px-6 py-1.5 text-sm font-light uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#8b7252] sm:mt-3 sm:py-4 sm:text-[clamp(20px,1rem,2rem)]"
      >
        REQUEST A QUOTE
      </button>
    </div>
  </section>
);

const ProductStory: React.FC<StorySectionProps> = (props) => (
  <>
    <StoryVideoSection {...props} />
    <StorySection {...props} />
  </>
);

export const HomePage: React.FC<HomePageProps> = ({
  onOpenSpecs,
  onOpenSustainability,
  onOpenSampleModal,
  onOpenArchitectPortal,
  onNavigate,
}) => {
  useProximitySnap();
  const [homeVideoReady, setHomeVideoReady] = useState(false);
  const [homePosterLoaded, setHomePosterLoaded] = useState(false);

  return (
  <div className="home-page w-full bg-white text-[#171717]">
    <section className="proximity-snap-section relative h-[100svh] min-h-[100svh] w-full overflow-hidden">
      <img
        src={homeVideoPoster}
        alt=""
        aria-hidden="true"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        onLoad={() => setHomePosterLoaded(true)}
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
      />
      <video
        src={
          homePosterLoaded
            ? getRequiredSupabaseAssetUrl('Home/Videos/website-video-optimized.mp4')
            : undefined
        }
        autoPlay
        loop
        muted
        playsInline
        preload="none"
        onPlaying={() => setHomeVideoReady(true)}
        onWaiting={() => setHomeVideoReady(false)}
        aria-hidden="true"
        className={`absolute inset-0 z-10 block h-full w-full bg-white object-cover object-center transition-opacity duration-300 ${homeVideoReady ? 'opacity-100' : 'opacity-0'}`}
      />
    </section>

    <section className="proximity-snap-section grid h-auto min-h-[100svh] w-full grid-rows-[minmax(50svh,auto)_minmax(50svh,auto)] bg-white lg:h-[100svh] lg:min-h-[100svh] lg:grid-rows-1 lg:grid-cols-2">
      <div className="flex min-h-0 flex-col justify-center px-6 py-6 sm:px-12 lg:px-[12%]">
        <img
          src={homePageLogo}
          alt="Triangle Wood"
          className="max-h-28 w-auto max-w-full object-contain object-left sm:max-h-44 lg:max-h-56"
        />
        <p className="mt-0 max-w-xl text-xl font-light leading-relaxed text-[#4b5563] sm:mt-2 sm:text-[clamp(22px,1.1rem,2.2rem)] sm:leading-7 lg:text-2xl">
          The finest things in life are often felt in the smallest details. At TRIANGLE WOOD, we
          bring together the spirit of Egyptian craftsmanship, inspired by a timeless appreciation
          for architecture and precision, with carefully selected woods and advanced European
          engineering. From our sophisticated click system to our UV-cured surfaces, every detail
          is considered, so you can simply enjoy the moments that make a place yours.
        </p>
      </div>
      <div className="flex min-h-0 flex-col items-center px-6 pb-6 sm:px-12 sm:pb-10 lg:justify-center lg:px-[4%] lg:py-8">
        <img
          src={woodNextToLogo}
          alt="Engineered wood floorboards beside the Triangle Wood logo"
          className="board-float min-h-0 w-full flex-1 object-contain"
        />
        <button
          type="button"
          onClick={onOpenSampleModal}
          className="mt-3 w-full max-w-2xl bg-[#171717] px-6 py-3 text-[clamp(18px,0.9rem,1.8rem)] font-light uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#8b7252] sm:py-4 sm:text-[clamp(20px,1rem,2rem)]"
        >
          REQUEST A QUOTE
        </button>
      </div>
    </section>

    {clickSystemStories.map((story) => (
      <ProductStory
        key={story.title}
        eyebrow="CLICK SYSTEM™"
        story={story}
        onOpenSampleModal={onOpenSampleModal}
      />
    ))}

    {uvSurfaceStories.map((story) => (
      <ProductStory
        key={story.title}
        eyebrow="UV SURFACE™"
        story={story}
        onOpenSampleModal={onOpenSampleModal}
      />
    ))}

    <TechnicalInfoFooter
      onOpenSpecs={onOpenSpecs}
      onOpenSustainability={onOpenSustainability}
      onOpenSampleModal={onOpenSampleModal}
      onOpenArchitectPortal={onOpenArchitectPortal}
      onNavigate={onNavigate}
    />
  </div>
  );
};


