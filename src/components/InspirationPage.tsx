import React, { useState } from 'react';
import { useProximitySnap } from '../hooks/useProximitySnap';
import { getRequiredSupabaseAssetUrl } from '../assets/images';
import rootsPoster from '../assets/Video Posters/OUR-ROOTS.webp';
import namesPoster from '../assets/Video Posters/THE-NAMES-WE-CARRY.webp';
import timberPoster from '../assets/Video Posters/THE-DEVOTION-THAT-TAKES-WOOD-FURTHER.webp';
import { TechnicalInfoFooter } from './TechnicalInfoFooter';
import type { SitePage } from './Navbar';

interface InspirationPageProps {
  onOpenSpecs: () => void;
  onOpenSustainability: () => void;
  onOpenSampleModal: () => void;
  onOpenArchitectPortal: () => void;
  onNavigate: (page: SitePage) => void;
}

interface InspirationVideoSectionProps {
  video: string;
  poster: string;
  title: string;
  subtitle?: string;
  isHero?: boolean;
  children?: React.ReactNode;
}

const InspirationVideoSection: React.FC<InspirationVideoSectionProps> = ({
  video,
  poster,
  title,
  subtitle,
  isHero = false,
  children,
}) => {
  const [videoReady, setVideoReady] = useState(false);
  const [posterLoaded, setPosterLoaded] = useState(false);

  return (
  <section className="proximity-snap-section relative h-[100svh] min-h-[100svh] w-full overflow-hidden bg-white">
    <img
      src={poster}
      alt=""
      aria-hidden="true"
      loading={isHero ? 'eager' : 'lazy'}
      fetchPriority={isHero ? 'high' : 'low'}
      decoding="async"
      onLoad={() => setPosterLoaded(true)}
      className="absolute inset-0 z-0 h-full w-full object-cover"
    />
    <video
      src={posterLoaded ? video : undefined}
      autoPlay
      loop
      muted
      playsInline
      preload="none"
      onPlaying={() => setVideoReady(true)}
      onWaiting={() => setVideoReady(false)}
      aria-label={`${title} video`}
      className={`absolute inset-0 z-10 h-full w-full bg-white object-cover transition-opacity duration-300 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
    />
    {videoReady && <div className="absolute inset-0 z-20 bg-black/35" />}
    <div className={`absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center ${videoReady ? 'text-white' : 'text-[#171717]'}`}>
      <h1 className="text-2xl font-light uppercase leading-[1.05] tracking-[0.04em] sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {subtitle && <p className="mt-3 text-sm font-light italic tracking-wide sm:text-lg">{subtitle}</p>}
    </div>
    {children && (
      <div className={`absolute inset-x-0 bottom-8 z-30 flex justify-center px-6 text-center ${videoReady ? 'text-white' : 'text-[#171717]'}`}>
        {children}
      </div>
    )}
  </section>
  );
};

interface InspirationStorySectionProps {
  eyebrow?: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  onOpenSampleModal: () => void;
}

const InspirationStorySection: React.FC<InspirationStorySectionProps> = ({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  onOpenSampleModal,
}) => (
  <section className="proximity-snap-section grid h-[100svh] min-h-[100svh] w-full grid-rows-[minmax(0,0.65fr)_minmax(0,1.35fr)] overflow-hidden bg-white lg:grid-rows-1 lg:grid-cols-2">
    <div className="flex min-h-0 flex-col justify-center overflow-hidden px-4 py-0 sm:px-12 lg:px-[12%]">
      {eyebrow && (
        <span className="mb-3 text-[0.65rem] font-light uppercase tracking-[0.22em] text-[#8b7252] sm:text-xs">
          {eyebrow}
        </span>
      )}
      <h2 className="max-w-xl text-2xl font-semibold leading-[1.05] tracking-[0.04em] text-[#171717] sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="mt-0 max-w-xl overflow-hidden text-sm font-light leading-relaxed text-[#4b5563] sm:mt-2 sm:text-xl sm:leading-8 lg:text-2xl">
        {description}
      </p>
    </div>

    <div className="flex min-h-0 -translate-y-12 flex-col items-center overflow-hidden px-3 pb-1 sm:px-12 sm:pb-10 lg:translate-y-0 lg:justify-center lg:px-[8%] lg:py-10">
      <img src={image} alt={imageAlt} loading="lazy" decoding="async" className="min-h-0 w-full flex-1 object-contain py-0 sm:py-6" />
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

export const InspirationPage: React.FC<InspirationPageProps> = ({
  onOpenSpecs,
  onOpenSustainability,
  onOpenSampleModal,
  onOpenArchitectPortal,
  onNavigate,
}) => {
  useProximitySnap();

  return (
  <main className="w-full bg-white text-[#171717]">
    <InspirationVideoSection
      video={getRequiredSupabaseAssetUrl('Inspiration/Videos/OUR ROOTS.mp4')}
      poster={rootsPoster}
      title="OUR ROOTS"
      subtitle="The Lineage of the Atelier"
      isHero
    />
    <InspirationStorySection
      title="A BEGINNING WE CARRY WITH US"
      description="Our story begins in Bulaq, Cairo, where Mostafa, our founder's father, spent a lifetime shaping wood by hand, with care and dedication that never left us. Today, that same spirit guides TRIANGLE WOOD, in the way we work with natural timber and the care we put into every floor we create."
      image={getRequiredSupabaseAssetUrl('Inspiration/Images/A BEGINNING WE CARRY WITH US.webp')}
      imageAlt="Illustration of a craftsman shaping wood by hand"
      onOpenSampleModal={onOpenSampleModal}
    />
    <InspirationVideoSection
      video={getRequiredSupabaseAssetUrl('Inspiration/Videos/THE NAMES WE CARRY.mp4')}
      poster={namesPoster}
      title="THE NAMES WE CARRY"
      subtitle="Inspired by the language, places and legacy of Ancient Egypt."
    >
      <p className="mt-0 max-w-4xl text-[0.6rem] font-light uppercase leading-relaxed tracking-[0.12em] text-white/90 sm:text-xs sm:tracking-[0.18em]">
        TEFNUT · GURNAH · AMARNA · NAPATA · BADARI · SIA · KUSH · NUBIA · ATUM
        <br />
        MENTUHOTEP · KIYA · MAYET · DESHRET · MENFE · PEPI · EDFU
      </p>
    </InspirationVideoSection>
    <InspirationStorySection
      title="INSPIRED BY WHAT ENDURES"
      description="There is something about the beauty of ancient Egypt that has always stayed with us — the care of its craftsmen, the patience behind every detail and the desire to create things that stand the test of time. It is a spirit we share as a team at TRIANGLE WOOD, and one we love to bring into every detail of our work, even in the names and natural character of the woods we choose."
      image={getRequiredSupabaseAssetUrl('Inspiration/Images/INSPIRED BY WHAT ENDURES.webp')}
      imageAlt="Illustration inspired by the architecture and hieroglyphs of ancient Egypt"
      onOpenSampleModal={onOpenSampleModal}
    />
    <InspirationVideoSection
      video={getRequiredSupabaseAssetUrl(
        'Inspiration/Videos/THE DEVOTION THAT TAKES WOOD FURTHER.mp4',
      )}
      poster={timberPoster}
      title="THE DEVOTION THAT TAKES WOOD FURTHER"
      subtitle="Timber Solutions"
    />
    <InspirationStorySection
      title="WHERE OUR LOVE FOR TIMBER TAKES US"
      description="Our love for timber has always taken us further, beyond the floor and into the spaces around us, inspiring us to create pergolas, bridges, staircases, outdoor seating, timber houses and much more, because we believe that wherever life meets architecture, there is a place for wood."
      image={getRequiredSupabaseAssetUrl(
        'Inspiration/Images/Monochrome Sketch of a Rustic Balcony House.webp',
      )}
      imageAlt="Monochrome sketch of a rustic balcony house"
      onOpenSampleModal={onOpenSampleModal}
    />
    <TechnicalInfoFooter
      onOpenSpecs={onOpenSpecs}
      onOpenSustainability={onOpenSustainability}
      onOpenSampleModal={onOpenSampleModal}
      onOpenArchitectPortal={onOpenArchitectPortal}
      onNavigate={onNavigate}
    />
  </main>
  );
};
