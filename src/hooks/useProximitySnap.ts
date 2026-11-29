import { useEffect } from 'react';

export const useProximitySnap = () => {
  useEffect(() => {
    const snapSettleDelay = 350;
    let scrollTimer: number | undefined;
    let snapFallbackTimer: number | undefined;
    let animationFrameId: number | undefined;
    let snapInProgress = false;
    let lastScrollY = window.scrollY;
    let scrollDirection: 'down' | 'up' | null = null;

    const finishSnap = () => {
      if (!snapInProgress) return;
      snapInProgress = false;
      if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
      if (snapFallbackTimer !== undefined) window.clearTimeout(snapFallbackTimer);
      if (animationFrameId !== undefined) window.cancelAnimationFrame(animationFrameId);
    };

    const cancelSnapForUserInput = (event: Event) => {
      if (event instanceof WheelEvent && event.deltaY !== 0) {
        scrollDirection = event.deltaY > 0 ? 'down' : 'up';
      }
      if (!snapInProgress) return;
      snapInProgress = false;
      if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
      if (snapFallbackTimer !== undefined) window.clearTimeout(snapFallbackTimer);
      if (animationFrameId !== undefined) window.cancelAnimationFrame(animationFrameId);
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY !== lastScrollY) {
        scrollDirection = currentY > lastScrollY ? 'down' : 'up';
        lastScrollY = currentY;
      }

      const footer = document.querySelector('footer');
      const footerRect = footer?.getBoundingClientRect();
      if (footerRect && footerRect.top < window.innerHeight && footerRect.bottom > 0) {
        if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
        scrollTimer = undefined;
        finishSnap();
        return;
      }

      if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (snapInProgress) {
          finishSnap();
          return;
        }

        if (scrollDirection === null || window.innerHeight <= 0) return;

        const viewportHeight = window.innerHeight;
        const scrollY = window.scrollY;
        let targetTop: number | null = null;
        let fallbackTop: number | null = null;

        document.querySelectorAll<HTMLElement>('.proximity-snap-section').forEach((section) => {
          const rect = section.getBoundingClientRect();
          if (rect.height <= 0) return;

          const sectionTop = scrollY + rect.top;
          const sectionBottom = sectionTop + rect.height;
          const sectionTarget = scrollDirection === 'down' && rect.height > viewportHeight + 1
            ? sectionBottom - viewportHeight
            : sectionTop;
          const isSectionAhead = scrollDirection === 'down'
            ? sectionBottom > scrollY + viewportHeight + 1
            : sectionTop < scrollY - 1;
          if (!isSectionAhead) {
            if (
              fallbackTop === null ||
              (scrollDirection === 'down' && sectionTarget > fallbackTop) ||
              (scrollDirection === 'up' && sectionTarget < fallbackTop)
            ) {
              fallbackTop = sectionTarget;
            }
          }

          if (isSectionAhead) {
            if (
              targetTop === null ||
              (scrollDirection === 'down' && sectionTarget < targetTop) ||
              (scrollDirection === 'up' && sectionTarget > targetTop)
            ) {
              targetTop = sectionTarget;
            }
          }
        });

        const snapTargetTop = targetTop ?? fallbackTop;
        if (snapTargetTop === null || Math.abs(snapTargetTop - scrollY) < 2) return;
        // Keep mid-section reading comfortable while making section-edge snapping stronger.
        if (Math.abs(snapTargetTop - scrollY) > viewportHeight * 0.4) return;

        snapInProgress = true;
        const startY = scrollY;
        const startTime = performance.now();
        const snapDuration = Math.min(
          650,
          Math.max(220, (Math.abs(snapTargetTop - startY) / viewportHeight) * 520),
        );
        const animateSnap = (now: number) => {
          const progress = Math.min((now - startTime) / snapDuration, 1);
          const easedProgress =
            progress < 0.5
              ? 4 * progress * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 3) / 2;
          window.scrollTo({
            top: progress === 1
              ? snapTargetTop
              : startY + (snapTargetTop - startY) * easedProgress,
            behavior: 'instant',
          });

          if (progress < 1) {
            animationFrameId = window.requestAnimationFrame(animateSnap);
          }
        };

        animationFrameId = window.requestAnimationFrame(animateSnap);
        snapFallbackTimer = window.setTimeout(finishSnap, snapDuration + 200);
      }, snapSettleDelay);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
        cancelSnapForUserInput(event);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', cancelSnapForUserInput, { passive: true });
    window.addEventListener('touchmove', cancelSnapForUserInput, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', cancelSnapForUserInput);
      window.removeEventListener('touchmove', cancelSnapForUserInput);
      window.removeEventListener('keydown', handleKeyDown);
      if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
      if (snapFallbackTimer !== undefined) window.clearTimeout(snapFallbackTimer);
      if (animationFrameId !== undefined) window.cancelAnimationFrame(animationFrameId);
    };
  }, []);
};
