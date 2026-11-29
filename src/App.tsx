import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { WOOD_COLORS, type WoodColor } from './data/woodData';
import { Navbar, type SitePage } from './components/Navbar';
import type { SceneItem } from './components/SceneGallery';
import { loadWebsiteData } from './data/supabaseWebsiteData';
import { prefetchColorImages } from './assets/images';
import { useResolutionScaledWheel } from './hooks/useResolutionScaledWheel';

const CollectionPage = lazy(() =>
  import('./components/CollectionPage').then(({ CollectionPage }) => ({
    default: CollectionPage,
  })),
);
const ParquetryPage = lazy(() =>
  import('./components/ParquetryPage').then(({ ParquetryPage }) => ({
    default: ParquetryPage,
  })),
);
const HomePage = lazy(() =>
  import('./components/HomePage').then(({ HomePage }) => ({ default: HomePage })),
);
const InspirationPage = lazy(() =>
  import('./components/InspirationPage').then(({ InspirationPage }) => ({
    default: InspirationPage,
  })),
);
const TimberSolutionsPage = lazy(() =>
  import('./components/TimberSolutionsPage').then(({ TimberSolutionsPage }) => ({
    default: TimberSolutionsPage,
  })),
);
const RequestSampleModal = lazy(() =>
  import('./components/RequestSampleModal').then(({ RequestSampleModal }) => ({
    default: RequestSampleModal,
  })),
);
const TechnicalSpecsModal = lazy(() =>
  import('./components/TechnicalModals').then(({ TechnicalSpecsModal }) => ({
    default: TechnicalSpecsModal,
  })),
);
const SustainabilityModal = lazy(() =>
  import('./components/TechnicalModals').then(({ SustainabilityModal }) => ({
    default: SustainabilityModal,
  })),
);
const ArchitectPortalModal = lazy(() =>
  import('./components/TechnicalModals').then(({ ArchitectPortalModal }) => ({
    default: ArchitectPortalModal,
  })),
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then(({ SearchModal }) => ({
    default: SearchModal,
  })),
);
const SceneDetailModal = lazy(() =>
  import('./components/SceneDetailModal').then(({ SceneDetailModal }) => ({
    default: SceneDetailModal,
  })),
);

type ModalName = 'sample' | 'specs' | 'sustainability' | 'architect' | 'search' | 'scene';

const getPageFromLocation = (): SitePage => {
  const page = window.location.pathname.split('/').filter(Boolean)[0];
  return ['collection', 'parquetry', 'timber', 'inspiration'].includes(page ?? '')
    ? (page as SitePage)
    : 'home';
};

export default function App() {
  useResolutionScaledWheel();

  const [currentPage, setCurrentPage] = useState<SitePage>(getPageFromLocation);
  const [currentColor, setCurrentColor] = useState<WoodColor>(WOOD_COLORS[0]); // TEFNUT
  const [selectedPatternId, setSelectedPatternId] = useState('wide-plank');
  const [searchParquetryProduct, setSearchParquetryProduct] = useState<string | null>(null);
  const [searchTimberProduct, setSearchTimberProduct] = useState<string | null>(null);
  const [isHeroImageOnly, setIsHeroImageOnly] = useState(false);
  const [isNavbarVisible, setIsNavbarVisible] = useState(false);
  const [navNonce, setNavNonce] = useState(0);
  
  // Modals state
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false);
  const [isSustainabilityModalOpen, setIsSustainabilityModalOpen] = useState(false);
  const [isArchitectPortalOpen, setIsArchitectPortalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [activeSceneModal, setActiveSceneModal] = useState<SceneItem | null>(null);
  const [mountedModals, setMountedModals] = useState<Set<ModalName>>(() => new Set());
  const [isCatalogReady, setIsCatalogReady] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [catalogLoadAttempt, setCatalogLoadAttempt] = useState(0);
  const navbarVisibilityRef = useRef(false);
  const setNavbarVisible = useCallback((visible: boolean) => {
    if (navbarVisibilityRef.current === visible) return;
    navbarVisibilityRef.current = visible;
    setIsNavbarVisible(visible);
  }, []);

  const rememberModal = (modal: ModalName) => {
    setMountedModals((current) => {
      if (current.has(modal)) return current;
      const next = new Set(current);
      next.add(modal);
      return next;
    });
  };

  const openSampleModal = () => {
    rememberModal('sample');
    setIsSampleModalOpen(true);
  };
  const openSpecsModal = () => {
    rememberModal('specs');
    setIsSpecsModalOpen(true);
  };
  const openSustainabilityModal = () => {
    rememberModal('sustainability');
    setIsSustainabilityModalOpen(true);
  };
  const openArchitectPortal = () => {
    rememberModal('architect');
    setIsArchitectPortalOpen(true);
  };
  const openSearchModal = () => {
    rememberModal('search');
    setIsSearchModalOpen(true);
  };
  const openSceneModal = (scene: SceneItem) => {
    rememberModal('scene');
    setActiveSceneModal(scene);
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getPageFromLocation());
      setSearchParquetryProduct(null);
      setSearchTimberProduct(null);
      setNavNonce((nonce) => nonce + 1);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    setCatalogError(null);
    loadWebsiteData()
      .then(() => {
        if (!active) return;
        setCurrentColor(WOOD_COLORS[0]);
        setIsCatalogReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCatalogError(
          error instanceof Error ? error.message : 'An unexpected Supabase error occurred.',
        );
      });

    return () => {
      active = false;
    };
  }, [catalogLoadAttempt]);

  useEffect(() => {
    if (!isCatalogReady || currentPage !== 'collection') return;

    const timer = window.setTimeout(() => {
      const implementation =
        currentPage === 'collection'
          ? (selectedPatternId === 'herringbone'
            ? 'HERRINGBONE'
            : selectedPatternId === 'chevron'
              ? 'CHEVRON'
              : 'WIDE PLANK')
          : 'WIDE PLANK';
      prefetchColorImages(currentColor.name, implementation);
    }, 120);

    return () => window.clearTimeout(timer);
  }, [currentColor, currentPage, isCatalogReady, selectedPatternId]);

  useEffect(() => {
    const hoverMediaQuery = window.matchMedia('(hover: none)');
    let shouldKeepHeaderVisible =
      window.innerWidth < 1280 || hoverMediaQuery.matches;
    const updateHeaderVisibility = (event: PointerEvent) => {
      setNavbarVisible(shouldKeepHeaderVisible || event.clientY <= window.innerHeight * 0.2);
    };
    const updateHeaderForViewport = () => {
      shouldKeepHeaderVisible =
        window.innerWidth < 1280 || hoverMediaQuery.matches;
      setNavbarVisible(shouldKeepHeaderVisible);
    };

    updateHeaderForViewport();
    window.addEventListener('pointermove', updateHeaderVisibility, { passive: true });
    window.addEventListener('pointerdown', updateHeaderVisibility, { passive: true });
    window.addEventListener('resize', updateHeaderForViewport);
    hoverMediaQuery.addEventListener('change', updateHeaderForViewport);
    return () => {
      window.removeEventListener('pointermove', updateHeaderVisibility);
      window.removeEventListener('pointerdown', updateHeaderVisibility);
      window.removeEventListener('resize', updateHeaderForViewport);
      hoverMediaQuery.removeEventListener('change', updateHeaderForViewport);
    };
  }, [setNavbarVisible]);

  // Scroll to top on page change
  const handleNavigate = (page: SitePage, sectionId?: string) => {
    const pagePath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== pagePath) window.history.pushState({ page }, '', pagePath);
    setIsHeroImageOnly(false);
    if (page !== 'parquetry') setSearchParquetryProduct(null);
    if (page !== 'timber') setSearchTimberProduct(null);
    setCurrentPage(page);
    if (page === 'parquetry' || page === 'timber') setNavNonce((n) => n + 1);
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#171717] font-sans antialiased selection:bg-[#D8BD8F]/30 selection:text-[#171717] flex flex-col justify-between">
      <div
        aria-hidden={!isNavbarVisible}
        onMouseEnter={() => {
          setIsHeroImageOnly(false);
          setNavbarVisible(true);
        }}
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out ${
          !isNavbarVisible
            ? '-translate-y-full pointer-events-none'
            : 'translate-y-0 pointer-events-auto'
        }`}
      >
        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onOpenSampleModal={openSampleModal}
          onOpenSearchModal={openSearchModal}
        />
      </div>

      {catalogError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-[70] flex max-w-sm items-center gap-3 rounded-lg border border-[#e5e2dd] bg-white/95 px-4 py-3 text-xs text-[#4b5563] shadow-lg"
        >
          <span>{`Catalogue unavailable: ${catalogError}`}</span>
          <button
            type="button"
            onClick={() => setCatalogLoadAttempt((attempt) => attempt + 1)}
            className="shrink-0 font-semibold uppercase tracking-wider text-[#8b7252] hover:text-[#171717]"
          >
            Retry
          </button>
        </div>
      )}

      <div key={currentPage === 'parquetry' ? `parquetry-${navNonce}` : currentPage === 'timber' ? `timber-${navNonce}` : currentPage} className="page-ease-out">
        <Suspense
          fallback={
            currentPage === 'timber' ? (
              <div aria-hidden="true" className="min-h-screen w-full bg-[#f1f1ef]" />
            ) : null
          }
        >
          {currentPage === 'home' ? (
            <HomePage
              onOpenSpecs={openSpecsModal}
              onOpenSustainability={openSustainabilityModal}
              onOpenSampleModal={openSampleModal}
              onOpenArchitectPortal={openArchitectPortal}
              onNavigate={handleNavigate}
            />
          ) : currentPage === 'parquetry' ? (
            <ParquetryPage
              initialProductName={searchParquetryProduct}
              onOpenSpecs={openSpecsModal}
              onOpenSustainability={openSustainabilityModal}
              onOpenSampleModal={openSampleModal}
              onOpenArchitectPortal={openArchitectPortal}
              onNavigate={handleNavigate}
            />
          ) : currentPage === 'timber' ? (
            <TimberSolutionsPage
              initialProductName={searchTimberProduct}
              isCatalogReady={isCatalogReady}
              onOpenSpecs={openSpecsModal}
              onOpenSustainability={openSustainabilityModal}
              onOpenSampleModal={openSampleModal}
              onOpenArchitectPortal={openArchitectPortal}
              onNavigate={handleNavigate}
            />
          ) : currentPage === 'inspiration' ? (
            <InspirationPage
              onOpenSpecs={openSpecsModal}
              onOpenSustainability={openSustainabilityModal}
              onOpenSampleModal={openSampleModal}
              onOpenArchitectPortal={openArchitectPortal}
              onNavigate={handleNavigate}
            />
          ) : (
            <CollectionPage
              currentColor={currentColor}
              selectedPatternId={selectedPatternId}
              onSelectPattern={setSelectedPatternId}
              isHeroImageOnly={isHeroImageOnly}
              onHeroImageOnlyChange={setIsHeroImageOnly}
              onSelectColor={setCurrentColor}
              onOpenSpecs={openSpecsModal}
              onOpenSustainability={openSustainabilityModal}
              onOpenSampleModal={openSampleModal}
              onOpenArchitectPortal={openArchitectPortal}
              onNavigate={handleNavigate}
              onOpenSceneModal={openSceneModal}
            />
          )}
        </Suspense>
      </div>
      {/* Modals & Interactive Overlays */}
      <Suspense fallback={null}>
        {mountedModals.has('sample') && (
          <RequestSampleModal
            isOpen={isSampleModalOpen}
            onClose={() => setIsSampleModalOpen(false)}
          />
        )}

        {mountedModals.has('specs') && (
          <TechnicalSpecsModal
            isOpen={isSpecsModalOpen}
            onClose={() => setIsSpecsModalOpen(false)}
            onOpenSample={openSampleModal}
          />
        )}

        {mountedModals.has('sustainability') && (
          <SustainabilityModal
            isOpen={isSustainabilityModalOpen}
            onClose={() => setIsSustainabilityModalOpen(false)}
          />
        )}

        {mountedModals.has('architect') && (
          <ArchitectPortalModal
            isOpen={isArchitectPortalOpen}
            onClose={() => setIsArchitectPortalOpen(false)}
            onOpenSample={openSampleModal}
          />
        )}

        {mountedModals.has('search') && (
          <SearchModal
            isOpen={isSearchModalOpen}
            onClose={() => setIsSearchModalOpen(false)}
            onSelectFlooringProduct={(color, patternId) => {
              setCurrentColor(color);
              setSelectedPatternId(patternId);
              handleNavigate('collection');
            }}
            onSelectParquetry={(name) => {
              handleNavigate('parquetry');
              setSearchParquetryProduct(name);
            }}
            onSelectTimber={(name) => {
              handleNavigate('timber');
              setSearchTimberProduct(name);
            }}
          />
        )}

        {mountedModals.has('scene') && (
          <SceneDetailModal
            scene={activeSceneModal}
            currentColorName={currentColor.name}
            onClose={() => setActiveSceneModal(null)}
            onRequestSample={openSampleModal}
            onNavigateHome={() => handleNavigate('home')}
          />
        )}
      </Suspense>
    </div>
  );
}
