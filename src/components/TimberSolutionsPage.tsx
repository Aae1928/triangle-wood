import React, { useEffect, useRef, useState } from 'react';
import { TechnicalInfoFooter } from './TechnicalInfoFooter';
import { timberScenes, TimberScene } from '../data/timberContent';
import { getRequiredSupabaseAssetUrl, getSupabaseAssetEntries } from '../assets/images';
import type { SitePage } from './Navbar';
import homeButtonImage from '../assets/Footer/Home button.png';

const connectedWalkwaysHero = getRequiredSupabaseAssetUrl(
  'Timber Solutions/Hero Images/Walkways Hero.webp',
);
const connectedTimberStructuresHero = getRequiredSupabaseAssetUrl(
  'Timber Solutions/Hero Images/Timber Structures Hero.webp',
);
const connectedHeroImages = [
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/01 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/02 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/03 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/04 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/05 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/06 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/07 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/08 HERO.webp'),
  getRequiredSupabaseAssetUrl('Timber Solutions/Hero Images/09 HERO.webp'),
];

interface TimberSolutionsPageProps {
  initialProductName?: string | null;
  isCatalogReady: boolean;
  onOpenSpecs: () => void;
  onOpenSustainability: () => void;
  onOpenSampleModal: () => void;
  onOpenArchitectPortal: () => void;
  onNavigate: (page: SitePage) => void;
}

interface GalleryImage {
  src: string;
  caption: string;
  scene?: TimberScene;
}

interface TimberItem {
  order: number;
  name: string;
  cover: string;
  hero?: string;
  heroName?: string;
  heroScene?: TimberScene;
  gallery: GalleryImage[];
}

const toTitle = (text: string) =>
  text.toLowerCase().replace(/(^|[\s&-])([a-z])/g, (_, sep: string, c: string) => sep + c.toUpperCase());

// Cover and folder names contain typos (OUTDOR, LANDCAPE), so match on normalised letters only.
const normalise = (text: string) =>
  text
    .toUpperCase()
    .replace(/OUTDOR(?!O)/g, 'OUTDOOR')
    .replace(/LANDCAPE/g, 'LANDSCAPE')
    .replace(/[^A-Z]/g, '');

const naturalSort = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

const numberedName = /^\d[a-z]-\d\d/i;
const colourSuffix = /-\s*([A-Z]+)$/;
const isGalleryName = (name: string) =>
  numberedName.test(name) || (!/^H?\d+-/.test(name) && colourSuffix.test(name));

const createTimberItems = (): Record<'Indoor' | 'Outdoor', TimberItem[]> => {
  const scenesById: Record<string, TimberScene> = {};
  const scenesByName: Record<string, TimberScene> = {};
  const heroScenesBySubject: Record<string, TimberScene> = {};
  timberScenes.forEach((scene) => {
    scenesById[scene.id] ??= scene;
    scenesByName[normalise(scene.subject)] ??= scene;
    if (scene.id.startsWith('H-')) heroScenesBySubject[normalise(scene.subject)] = scene;
  });

  const entries = getSupabaseAssetEntries('TIMBER SOLUTIONS/');
  const folderImages: Record<string, { name: string; src: string }[]> = {};
  const coverFiles = entries.filter((entry) => entry.path.split('/').length === 2);
  entries
    .filter((entry) => entry.path.split('/').length === 3)
    .forEach((entry) => {
      const parts = entry.path.split('/');
      const key = normalise(parts[parts.length - 2]);
      (folderImages[key] ??= []).push({
        name: entry.filename.replace(/\.webp$/i, ''),
        src: entry.src,
      });
    });

  const items: Record<'Indoor' | 'Outdoor', TimberItem[]> = { Indoor: [], Outdoor: [] };
  coverFiles.forEach(({ filename, src: cover }) => {
    const base = filename.replace(/\.webp$/i, '');
    const match = base.match(/^(\d+)-\s*(.+?)\s+-\s+(.+)$/);
    if (!match) return;
    const files = folderImages[normalise(base)] ?? [];
    const heroImage = files.find((file) => !isGalleryName(file.name));
    const hero = heroImage?.src;
    const gallery = files
      .filter((file) => isGalleryName(file.name))
      .sort((a, b) => naturalSort(a.name, b.name))
      .map((file) => {
        const id = file.name.match(/^(\d[a-e]-\d\d)/i)?.[1].toLowerCase();
        return {
          src: file.src,
          caption: numberedName.test(file.name) ? '' : toTitle(file.name.match(colourSuffix)![1]),
          scene: id ? scenesById[id] : scenesByName[normalise(file.name)],
        };
      });
    items[match[2].startsWith('INTERIOR') ? 'Indoor' : 'Outdoor'].push({
      order: Number(match[1]),
      name: toTitle(match[3].replace(/OUTDOR /g, 'OUTDOOR ')),
      cover,
      hero,
      heroName: heroImage?.name,
      heroScene: heroScenesBySubject[normalise(match[3])],
      gallery,
    });
  });
  (Object.keys(items) as (keyof typeof items)[]).forEach((key) =>
    items[key].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name)),
  );
  return items;
};

const SECTIONS = ['Outdoor', 'Indoor'] as const;
const ImagePlaceholder: React.FC<{ label: string; className?: string }> = ({
  label,
  className = '',
}) => (
  <div
    role="img"
    aria-label={label}
    className={`flex items-center justify-center border border-dashed border-[#c9c6c0] bg-[#f1f1ef] text-[0.6875rem] font-mono uppercase tracking-[0.2em] text-[#9ca3af] ${className}`}
  >
    {label}
  </div>
);

const ArrowButton: React.FC<{ direction: 'prev' | 'next'; onClick: () => void }> = ({
  direction,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={direction === 'prev' ? 'Previous images' : 'Next images'}
    className={`absolute top-1/2 z-10 -translate-y-1/2 p-3 text-white drop-shadow-lg transition-transform hover:scale-110 ${
      direction === 'prev' ? 'left-1' : 'right-1'
    }`}
  >
    <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {direction === 'prev' ? <path d="M16 4v16L5 12z" /> : <path d="M8 4v16l11-8z" />}
    </svg>
  </button>
);

const TIMBER_GALLERY_CYCLE_DURATION = 45_000;

const normaliseCycleTime = (time: number) =>
  ((time % TIMBER_GALLERY_CYCLE_DURATION) + TIMBER_GALLERY_CYCLE_DURATION) %
  TIMBER_GALLERY_CYCLE_DURATION;

const TimberProduct: React.FC<{
  item: TimberItem;
  onBack: () => void;
  onQuote: () => void;
  onNavigateHome: () => void;
}> = ({ item, onBack, onQuote, onNavigateHome }) => {
  const { gallery } = item;
  const [hasHeroLoaded, setHasHeroLoaded] = useState(false);
  const [selected, setSelected] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const galleryTrackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const cycleTimeRef = useRef(0);
  const dragStartX = useRef(0);
  const dragDistance = useRef(0);
  const dragBaseX = useRef(0);
  const dragBaseTime = useRef(0);
  const dragPointerId = useRef<number | null>(null);
  const didDrag = useRef(false);
  const resumeTimeout = useRef<number | null>(null);
  const carouselImages =
    gallery.length > 1
      ? [...gallery, ...gallery]
      : gallery;

  const cancelResumeTimeout = () => {
    if (resumeTimeout.current !== null) {
      window.clearTimeout(resumeTimeout.current);
      resumeTimeout.current = null;
    }
  };

  const createPausedAnimation = (time: number) => {
    const track = galleryTrackRef.current;
    if (!track || gallery.length < 2) return null;

    track.style.removeProperty('transform');
    const animation = track.animate(
      [{ transform: 'translateX(0%)' }, { transform: 'translateX(-50%)' }],
      {
        duration: TIMBER_GALLERY_CYCLE_DURATION,
        iterations: Infinity,
        easing: 'linear',
      },
    );
    animation.pause();
    animation.currentTime = normaliseCycleTime(time);
    animationRef.current = animation;
    return animation;
  };

  const resumeCycleAfterRelease = () => {
    cancelResumeTimeout();

    resumeTimeout.current = window.setTimeout(() => {
      resumeTimeout.current = null;
      if (!animationRef.current) createPausedAnimation(cycleTimeRef.current);
      animationRef.current?.play();
    }, 100);
  };

  const setCyclePosition = (time: number, resumeAfterRelease: boolean) => {
    const position = normaliseCycleTime(time);
    cycleTimeRef.current = position;

    const track = galleryTrackRef.current;
    if (!track || gallery.length < 2) return;

    const animation = animationRef.current ?? createPausedAnimation(position);
    if (animation) {
      animation.pause();
      animation.currentTime = position;
    }
    if (resumeAfterRelease) resumeCycleAfterRelease();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (gallery.length < 2 || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const track = galleryTrackRef.current;
    if (!track) return;

    cancelResumeTimeout();
    const cycleTime = animationRef.current
      ? normaliseCycleTime(Number(animationRef.current.currentTime ?? cycleTimeRef.current))
      : cycleTimeRef.current;
    const currentTransform = getComputedStyle(track).transform;
    const currentX =
      currentTransform === 'none' ? 0 : new DOMMatrixReadOnly(currentTransform).m41;
    animationRef.current?.cancel();
    animationRef.current = null;
    cycleTimeRef.current = cycleTime;
    track.style.transform = `translate3d(${currentX}px, 0, 0)`;

    const captureTarget =
      event.target instanceof Element ? event.target.closest('button') : null;
    (captureTarget ?? event.currentTarget).setPointerCapture(event.pointerId);
    dragPointerId.current = event.pointerId;
    dragStartX.current = event.clientX;
    dragDistance.current = 0;
    dragBaseX.current = currentX;
    dragBaseTime.current = cycleTime;
    didDrag.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== event.pointerId) return;
    const distance = event.clientX - dragStartX.current;
    dragDistance.current = distance;
    if (Math.abs(distance) > 6) didDrag.current = true;
    if (galleryTrackRef.current) {
      galleryTrackRef.current.style.transform = `translate3d(${dragBaseX.current + distance}px, 0, 0)`;
    }
  };

  const handlePointerRelease = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerId.current !== event.pointerId) return;
    dragPointerId.current = null;
    setIsDragging(false);

    const trackWidth = galleryTrackRef.current?.getBoundingClientRect().width ?? 0;
    const dragTime =
      trackWidth > 0
        ? (-dragDistance.current / (trackWidth / 2)) * TIMBER_GALLERY_CYCLE_DURATION
        : 0;
    setCyclePosition(dragBaseTime.current + dragTime, false);
    resumeCycleAfterRelease();
  };

  const moveGalleryFromControl = (direction: 1 | -1) => {
    const currentTime = animationRef.current
      ? Number(animationRef.current.currentTime ?? cycleTimeRef.current)
      : cycleTimeRef.current;
    setCyclePosition(
      currentTime + (direction * TIMBER_GALLERY_CYCLE_DURATION) / gallery.length,
      true,
    );
  };

  useEffect(() => {
    const track = galleryTrackRef.current;

    if (track && gallery.length > 1) {
      animationRef.current = track.animate(
        [{ transform: 'translateX(0%)' }, { transform: 'translateX(-50%)' }],
        {
          duration: TIMBER_GALLERY_CYCLE_DURATION,
          iterations: Infinity,
          easing: 'linear',
        },
      );
    }

    return () => {
      if (resumeTimeout.current !== null) window.clearTimeout(resumeTimeout.current);
      animationRef.current?.cancel();
      animationRef.current = null;
    };
  }, [gallery.length]);

  const current = gallery[selected];
  const productName = normalise(item.name);
  const heroSrc = productName.includes('WALKWAY')
    ? connectedWalkwaysHero
    : productName.includes('TIMBERSTRUCTURES')
      ? connectedTimberStructuresHero
      : item.hero ?? item.cover;

  return (
    <>
      <div className="h-[100svh] w-full bg-[#f1f1ef]">
        <img
          src={heroSrc}
          alt={`${item.name} hero`}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onLoad={() => setHasHeroLoaded(true)}
          onError={() => setHasHeroLoaded(true)}
          className="h-full w-full object-cover"
        />
      </div>

      <section className="mx-auto grid w-full max-w-7xl gap-6 px-6 py-10 sm:px-10 md:grid-cols-2 md:gap-12 md:px-14">
        <div>
          <h1 className="font-display-brand text-xl font-semibold text-[#171717] sm:text-2xl">
            {item.heroScene?.title ?? item.name}
          </h1>
          <p className="font-display-brand font-light italic text-[#4b5563]">
            {item.heroScene?.heroText ?? item.name}
          </p>
        </div>
        <div className="text-xs leading-relaxed text-[#171717]">
          <h2 className="font-display-brand mb-1 font-semibold uppercase">Material Description</h2>
          <p className={`font-display-brand font-light ${item.heroScene ? '' : 'text-[#9ca3af]'}`}>
            {item.heroScene?.description ?? 'Description coming soon.'}
          </p>
          <button
            type="button"
            onClick={onQuote}
            className="mt-3 w-full bg-[#ba8c62] px-6 py-3 text-[clamp(18px,0.9rem,1.8rem)] font-light uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#a97d55] sm:py-4 sm:text-[clamp(20px,1rem,2rem)]"
          >
            Request a Quote
          </button>
        </div>
      </section>

      {gallery.length > 0 && (
        <>
          <section className="relative" aria-label={`${item.name} gallery`}>
            <div
              className="touch-pan-y overflow-hidden"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              onDragStart={(event) => event.preventDefault()}
            >
              <div
                ref={galleryTrackRef}
                className={`flex w-max select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              >
                {carouselImages.map((image, index) => {
                  const isDuplicate = gallery.length > 1 && index >= gallery.length;
                  const galleryIndex = index % gallery.length;
                  return (
                    <button
                      type="button"
                      key={`${image.src}-${index}`}
                      onClick={(event) => {
                        if (didDrag.current) {
                          event.preventDefault();
                          didDrag.current = false;
                          return;
                        }
                        setSelected(galleryIndex);
                      }}
                      aria-label={`Show image ${galleryIndex + 1}`}
                      aria-pressed={galleryIndex === selected}
                      aria-hidden={isDuplicate}
                      tabIndex={isDuplicate ? -1 : 0}
                      draggable={false}
                      className="aspect-[4/3] w-[50vw] flex-none overflow-hidden bg-[#f1f1ef] sm:w-[25vw]"
                    >
                      <img
                        src={hasHeroLoaded ? image.src : undefined}
                        alt=""
                        loading="eager"
                        fetchPriority="auto"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-cover transition-opacity hover:opacity-70"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
            {gallery.length > 1 && (
              <>
                <ArrowButton direction="prev" onClick={() => moveGalleryFromControl(-1)} />
                <ArrowButton direction="next" onClick={() => moveGalleryFromControl(1)} />
              </>
            )}
          </section>

          <section className="grid min-h-[100svh] w-full content-center gap-8 px-6 py-10 sm:px-10 md:grid-cols-[2fr_1fr] md:items-center md:px-14">
            <div className="min-w-0">
              <img
                src={current.src}
                alt={current.caption || item.name}
                className="max-h-[65svh] w-full object-contain"
              />
              <div className="px-6 pt-4 sm:px-10">
                <p className="font-display-brand text-xl font-semibold text-[#171717] sm:text-2xl">
                  {current.scene?.title ?? item.name}
                </p>
                <p className="font-display-brand font-light italic text-[#4b5563]">
                  {[current.caption, current.scene?.heroText].filter(Boolean).join(' — ') ||
                    item.name}
                </p>
              </div>
            </div>
            <div className="min-w-0 text-xs leading-relaxed text-[#171717]">
              <h2 className="font-display-brand mb-2 text-[clamp(21px,1.05rem,2.1rem)] font-semibold uppercase">Material Description</h2>
              <p className={`font-display-brand text-base font-light sm:text-[clamp(22px,1.1rem,2.2rem)] ${current.scene ? '' : 'text-[#9ca3af]'}`}>
                {current.scene?.description ?? 'Description coming soon.'}
              </p>
              <button
                type="button"
                onClick={onQuote}
                className="mt-4 w-full bg-[#ba8c62] px-6 py-3 text-[clamp(18px,0.9rem,1.8rem)] font-light uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#a97d55] sm:py-4 sm:text-[clamp(20px,1rem,2rem)]"
              >
                REQUEST A QUOTE
              </button>
              <div className="mt-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="max-w-full whitespace-normal px-3 py-2 text-center text-[clamp(16px,1.8vw,1.3rem)] uppercase tracking-[0.08em] text-[#8b7252] transition-colors hover:text-[#171717] sm:tracking-[0.12em] md:tracking-[0.15em] lg:tracking-[0.18em]"
                >
                  ← Back to Timber Solutions
                </button>
                <button
                  type="button"
                  aria-label="Home"
                  onClick={onNavigateHome}
                  className="flex translate-y-5 items-center justify-center transition-opacity hover:opacity-75"
                >
                  <img src={homeButtonImage} alt="" className="h-10 w-10 object-contain" />
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
};

export const TimberSolutionsPage: React.FC<TimberSolutionsPageProps> = ({
  initialProductName = null,
  isCatalogReady,
  onOpenSpecs,
  onOpenSustainability,
  onOpenSampleModal,
  onOpenArchitectPortal,
  onNavigate,
}) => {
  const [selectedName, setSelectedName] = useState<string | null>(() =>
    initialProductName ?? new URLSearchParams(window.location.search).get('product'),
  );
  const items = createTimberItems();
  const heroOptions = connectedHeroImages;
  const [overviewHeroIndex, setOverviewHeroIndex] = useState(() => {
    if (!heroOptions.length) return 0;
    return Math.floor(Math.random() * heroOptions.length);
  });
  useEffect(() => {
    if (selectedName || heroOptions.length < 2) return;
    const timer = window.setInterval(() => {
      setOverviewHeroIndex((index) => index + 1);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [heroOptions.length, selectedName]);
  useEffect(() => {
    if (
      overviewHeroIndex === heroOptions.length &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setOverviewHeroIndex(0);
    }
  }, [heroOptions.length, overviewHeroIndex]);
  const handleOverviewHeroTransitionEnd = (
    event: React.TransitionEvent<HTMLDivElement>,
  ) => {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== 'transform' ||
      overviewHeroIndex !== heroOptions.length
    ) {
      return;
    }

    const track = event.currentTarget;
    track.style.transition = 'none';
    setOverviewHeroIndex(0);
    window.requestAnimationFrame(() => track.style.removeProperty('transition'));
  };
  const overviewHero = heroOptions[overviewHeroIndex] ?? '';
  const selected = [...items.Outdoor, ...items.Indoor].find((item) => item.name === selectedName);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedName) {
      url.searchParams.set('product', selectedName);
    } else {
      url.searchParams.delete('product');
    }
    window.history.replaceState(window.history.state, '', url);
  }, [selectedName]);

  const select = (name: string | null) => {
    setSelectedName(name);
    if (name && overviewHeroIndex >= heroOptions.length) setOverviewHeroIndex(0);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="w-full bg-white">
      {selected ? (
        <TimberProduct
          key={selected.name}
          item={selected}
          onBack={() => select(null)}
          onQuote={onOpenSampleModal}
          onNavigateHome={() => onNavigate('home')}
        />
      ) : selectedName && !isCatalogReady ? (
        <div aria-hidden="true" className="h-[100svh] w-full bg-[#f1f1ef]" />
      ) : (
        <>
          <div className="relative h-[100svh] w-full overflow-hidden bg-[#f1f1ef]">
            <div
              className="flex h-full transition-transform duration-[2000ms] ease-in-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${overviewHeroIndex * 100}%)` }}
              onTransitionEnd={handleOverviewHeroTransitionEnd}
            >
              {[...heroOptions, ...heroOptions.slice(0, 1)].map((src, index) => (
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt={index === overviewHeroIndex ? 'Timber Solutions' : ''}
                  aria-hidden={index !== overviewHeroIndex}
                  loading={index === overviewHeroIndex ? 'eager' : 'lazy'}
                  fetchPriority={index === overviewHeroIndex ? 'high' : 'low'}
                  decoding="async"
                  className="h-full w-full flex-none object-cover"
                />
              ))}
            </div>
            <div
              className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2"
              aria-label="Timber Solutions image slideshow"
            >
              {heroOptions.map((_, index) => (
                <span
                  key={index}
                  aria-label={`Image ${index + 1} of ${heroOptions.length}`}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    overviewHeroIndex % heroOptions.length === index
                      ? 'w-8 bg-white'
                      : 'w-2 bg-white/55'
                  }`}
                />
              ))}
            </div>
          </div>
          <main className="mx-auto w-full max-w-6xl space-y-20 px-4 pb-24 pt-24 sm:px-6">
            {SECTIONS.map((title) => (
              <section key={title} aria-label={title}>
                <h2 className="mb-12 text-center text-sm font-semibold uppercase tracking-[0.2em] text-[#171717] sm:text-base">
                  {title}
                </h2>
                <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
                  {items[title].map(({ name, cover }) => (
                    <button
                      type="button"
                      key={name}
                      onClick={() => select(name)}
                      aria-label={`View ${name}`}
                      className="group flex flex-col items-center gap-3 text-center"
                    >
                      <img
                        src={cover}
                        alt={name}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-opacity group-hover:opacity-80"
                      />
                      <span className="text-xs uppercase tracking-wider text-[#171717]">{name}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </main>
        </>
      )}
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
