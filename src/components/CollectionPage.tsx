import React, { useEffect } from 'react';
import { WoodColor, WOOD_COLORS, PATTERNS } from '../data/woodData';
import { ColorSidebar } from './ColorSidebar';
import { SceneGallery, SceneItem } from './SceneGallery';
import { TechnicalInfoFooter } from './TechnicalInfoFooter';
import { findWoodRender, type WoodImplementation } from '../assets/images';
import { useAfterFirstPaint } from '../hooks/useAfterFirstPaint';
import type { SitePage } from './Navbar';

interface CollectionPageProps {
  currentColor: WoodColor;
  selectedPatternId: string;
  onSelectPattern: (patternId: string) => void;
  onSelectColor: (color: WoodColor) => void;
  onOpenSpecs: () => void;
  onOpenSustainability: () => void;
  onOpenSampleModal: () => void;
  onOpenArchitectPortal: () => void;
  onOpenSceneModal: (scene: SceneItem) => void;
  onNavigate: (page: SitePage) => void;
  isHeroImageOnly: boolean;
  onHeroImageOnlyChange: (isImageOnly: boolean) => void;
}

export const CollectionPage: React.FC<CollectionPageProps> = ({
  currentColor,
  selectedPatternId,
  onSelectPattern,
  onSelectColor,
  onOpenSpecs,
  onOpenSustainability,
  onOpenSampleModal,
  onOpenArchitectPortal,
  onNavigate,
  onOpenSceneModal,
  isHeroImageOnly,
  onHeroImageOnlyChange,
}) => {
  const canLoadHeroImage = useAfterFirstPaint();
  const activePatternId = selectedPatternId;
  const activeImplementation = (
    PATTERNS.find(({ id }) => id === activePatternId)?.name ?? 'WIDE PLANK'
  ) as WoodImplementation;
  const heroSlides = PATTERNS.flatMap((pattern) => {
    const render = findWoodRender(
      currentColor.name,
      pattern.name as WoodImplementation,
      'HEROO',
    );
    return render ? [{ patternId: pattern.id, patternName: pattern.name, render }] : [];
  });
  const heroSlideSources = heroSlides.map(({ render }) => render.src).join('|');

  useEffect(() => {
    if (!canLoadHeroImage || heroSlides.length < 2) return;

    const intervalId = window.setInterval(() => {
      const currentIndex = heroSlides.findIndex(({ patternId }) => patternId === selectedPatternId);
      const nextSlide = heroSlides[(currentIndex + 1) % heroSlides.length];
      onSelectPattern(nextSlide.patternId);
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [
    canLoadHeroImage,
    currentColor.name,
    heroSlideSources,
    onSelectPattern,
    selectedPatternId,
  ]);

  return (
    <div key={currentColor.id} className="page-ease-out w-full min-h-[100svh] bg-white text-[#171717]">
      {/* Main Container */}
      <div className="relative w-full">
        {/* Floating / Sticky Sidebar for 16 Colours (Desktop) */}
        <div
          aria-hidden={isHeroImageOnly}
          onMouseEnter={() => onHeroImageOnlyChange(false)}
          className={`pointer-events-none absolute left-6 top-0 bottom-16 z-30 hidden xl:block transition-opacity duration-500 ${
            isHeroImageOnly ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <ColorSidebar
            selectedColorId={currentColor.id}
            onSelectColor={onSelectColor}
            className="pointer-events-auto sticky top-28"
          />
        </div>

        {/* Hero Section */}
        <section className="relative w-full h-[100svh] min-h-[100svh] overflow-hidden">
          <div className="absolute inset-0 z-0">
            {heroSlides.map(({ patternId, patternName, render }) => {
              const isActive = patternId === activePatternId;

              return (
                <img
                  key={patternId}
                  src={canLoadHeroImage ? render.src : undefined}
                  alt={isActive ? `${currentColor.name} ${patternName} architectural render` : ''}
                  aria-hidden={!isActive}
                  loading="eager"
                  fetchPriority={isActive ? 'high' : 'low'}
                  decoding="async"
                  className={`absolute inset-0 block h-full w-full object-cover object-center transition-opacity duration-700 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              );
            })}
          </div>

          <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3 sm:bottom-8 sm:right-8">
            {PATTERNS.map((pattern) => {
              const isSelected = activePatternId === pattern.id;
              const patternRender = findWoodRender(
                currentColor.name,
                pattern.name as WoodImplementation,
                'SCENE2',
              );

              return (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() => onSelectPattern(pattern.id)}
                  aria-label={`Select ${pattern.name} pattern`}
                  title={pattern.name}
                  className={`group relative h-16 w-16 overflow-hidden rounded-full border shadow-xl transition-all duration-300 sm:h-20 sm:w-20 ${
                    isSelected
                      ? 'border-[#D8BD8F] ring-2 ring-[#D8BD8F]/50'
                      : 'border-white/40 bg-white/10 hover:border-[#D8BD8F] hover:bg-white/15'
                  }`}
                >
                  {patternRender?.src && (
                    <img
                      src={patternRender.src}
                      alt={`${currentColor.name} ${pattern.name}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                  {!patternRender?.src && (
                    <div className="flex h-full w-full items-center justify-center bg-black/20 text-[0.6875rem] font-mono uppercase tracking-[0.22em] text-white">
                      {pattern.name.split(' ')[0].slice(0, 2)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <div className="w-full bg-white pb-10 pt-6">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:pl-64">
            <div className="grid items-end gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(max(220px,11rem),0.7fr)]">
              <div className="space-y-1 text-left">
                <h2 className="text-left text-4xl font-light uppercase tracking-[0.14em] text-[#171717] sm:text-5xl">
                  {currentColor.name}
                </h2>
                <p className="text-left text-xs uppercase tracking-[0.18em] text-[#8b7252] sm:text-sm">
                  {activeImplementation}
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenSampleModal}
                className="mt-3 w-full max-w-2xl md:justify-self-end bg-[#ba8c62] px-6 py-3 text-[clamp(14px,1.2vw,1rem)] font-light uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#a97d55] sm:py-4"
              >
                REQUEST A QUOTE
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Horizontal 16 Colours Strip */}
        <div className="xl:hidden h-[70px] w-full overflow-hidden border-y border-[#e5e2dd] bg-white px-4">
          <div className="flex h-full w-max animate-[colour-ruler-right_60s_linear_infinite] items-center">
            {[0, 1].map((setIndex) => (
              <div
                key={setIndex}
                className={`flex min-w-max items-center gap-3 pr-3 ${
                  setIndex === 1 ? 'pl-3' : ''
                }`}
                aria-hidden={setIndex === 1}
              >
                {WOOD_COLORS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onSelectColor(w)}
                    tabIndex={setIndex === 0 ? 0 : -1}
                    className={`flex min-h-12 items-center gap-3 rounded-lg px-3 py-1 text-sm transition-all ${
                      setIndex === 0 ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      currentColor.id === w.id
                        ? 'border border-white/40 bg-white/10 font-semibold text-black'
                        : 'text-black hover:bg-white/10 hover:text-black'
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded border border-black/20"
                      style={{ backgroundColor: w.sampleHex }}
                    />
                    <span className="truncate text-sm uppercase tracking-wider">
                      {w.name}
                    </span>
                    {currentColor.id === w.id && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D8BD8F]" />
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Content Body Sections */}
        <main className="w-full py-16 xl:pl-64 space-y-24">
          {PATTERNS.map((pattern, index) => {
            const implementation = pattern.name as WoodImplementation;
            const boardRender =
              findWoodRender(currentColor.name, implementation, '3D') ??
              findWoodRender(currentColor.name, implementation, null);
            const boardSectionId =
              index === 0 ? 'the-board-section' : `the-board-section-${pattern.id}`;
            const gallerySectionId =
              index === 0 ? 'scenes-section' : `scenes-section-${pattern.id}`;

            return (
              <div key={pattern.id} className="space-y-6">
                <section id={boardSectionId} className="space-y-6 scroll-mt-28">
                  <div className="flex flex-col gap-4 border-b border-[#e5e2dd] px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div>
                      <h2 className="text-2xl md:text-3xl font-serif-luxury tracking-[0.2em] uppercase text-[#171717]">
                        THE BOARD — {pattern.name}
                      </h2>
                      <p className="text-xs tracking-[0.2em] uppercase text-[#8b7252] mt-1 font-mono">
                        {['KHUFU HORIZON', 'OSIRIS RYTHM', 'HORUS VECTOR'][index]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenSampleModal}
                      className="w-full bg-[#ba8c62] px-6 py-3 text-[clamp(14px,1.2vw,1rem)] font-light uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#a97d55] sm:w-auto sm:py-4"
                    >
                      REQUEST A QUOTE
                    </button>
                  </div>
                  <div className="rounded-2xl bg-white py-3">
                    {boardRender && (
                      <div className="flex h-[min(50svh,24rem)] w-full items-center justify-center overflow-hidden sm:h-[70svh] sm:max-h-[42rem]">
                        <img
                          src={boardRender.src}
                          alt={`${currentColor.name} ${implementation.toLowerCase()} flooring board`}
                          loading={implementation === 'CHEVRON' ? 'eager' : 'lazy'}
                          fetchPriority={implementation === 'CHEVRON' ? 'high' : 'auto'}
                          decoding={implementation === 'CHEVRON' ? 'sync' : 'async'}
                          className={`collection-board-float board-float block h-[70%] max-h-[45svh] w-[70%] object-contain sm:h-full sm:max-h-[42rem] sm:w-full ${
                            implementation === 'CHEVRON' ? 'chevron-board-enhanced' : ''
                          }`}
                        />
                      </div>
                    )}
                  </div>
                </section>

                <section id={gallerySectionId} className="min-w-0 scroll-mt-28">
                  <SceneGallery
                    currentColorName={currentColor.name}
                    currentImplementation={implementation}
                    onOpenSceneModal={onOpenSceneModal}
                  />
                </section>
              </div>
            );
          })}
        </main>
      </div>

      {/* Technical Info & Footer */}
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
