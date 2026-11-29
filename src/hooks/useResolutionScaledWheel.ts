import { useEffect } from 'react';

const REFERENCE_WIDTH = 1920;
const REFERENCE_HEIGHT = 1080;
const LINE_HEIGHT = 16;
const SCROLL_EPSILON = 0.5;

export const useResolutionScaledWheel = () => {
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        !event.cancelable ||
        event.ctrlKey ||
        event.metaKey ||
        (event.deltaX === 0 && event.deltaY === 0)
      ) {
        return;
      }

      const target = event.target instanceof Element
        ? event.target
        : event.target instanceof Node
          ? event.target.parentElement
          : null;
      const lineScale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? LINE_HEIGHT : 1;
      const pageScaleX = event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerWidth : 1;
      const pageScaleY = event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      const scaleX = event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? 1
        : window.innerWidth / REFERENCE_WIDTH;
      const scaleY = event.deltaMode === WheelEvent.DOM_DELTA_PAGE
        ? 1
        : window.innerHeight / REFERENCE_HEIGHT;

      let remainingX = event.deltaX * lineScale * pageScaleX * scaleX;
      let remainingY = event.deltaY * lineScale * pageScaleY * scaleY;
      let element = target;

      while (
        element &&
        element !== document.body &&
        element !== document.documentElement &&
        (Math.abs(remainingX) >= SCROLL_EPSILON || Math.abs(remainingY) >= SCROLL_EPSILON)
      ) {
        if (element instanceof HTMLElement) {
          const style = getComputedStyle(element);
          const canScrollX =
            (style.overflowX === 'auto' || style.overflowX === 'scroll' || style.overflowX === 'overlay') &&
            element.scrollWidth > element.clientWidth;
          const canScrollY =
            (style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflowY === 'overlay') &&
            element.scrollHeight > element.clientHeight;

          if (canScrollX && Math.abs(remainingX) >= SCROLL_EPSILON) {
            const maxScroll = element.scrollWidth - element.clientWidth;
            const nextScroll = Math.max(0, Math.min(maxScroll, element.scrollLeft + remainingX));
            const consumed = nextScroll - element.scrollLeft;
            if (consumed !== 0) {
              event.preventDefault();
              element.scrollLeft = nextScroll;
              remainingX -= consumed;
            }
            if (Math.abs(remainingX) >= SCROLL_EPSILON && style.overscrollBehaviorX !== 'auto') {
              remainingX = 0;
            }
          }

          if (canScrollY && Math.abs(remainingY) >= SCROLL_EPSILON) {
            const maxScroll = element.scrollHeight - element.clientHeight;
            const nextScroll = Math.max(0, Math.min(maxScroll, element.scrollTop + remainingY));
            const consumed = nextScroll - element.scrollTop;
            if (consumed !== 0) {
              event.preventDefault();
              element.scrollTop = nextScroll;
              remainingY -= consumed;
            }
            if (Math.abs(remainingY) >= SCROLL_EPSILON && style.overscrollBehaviorY !== 'auto') {
              remainingY = 0;
            }
          }
        }

        element = element.parentElement;
      }

      const scrollRoot = document.scrollingElement;
      if (!scrollRoot) return;

      const maxScrollLeft = scrollRoot.scrollWidth - scrollRoot.clientWidth;
      const maxScrollTop = scrollRoot.scrollHeight - scrollRoot.clientHeight;
      const nextScrollLeft = Math.max(0, Math.min(maxScrollLeft, scrollRoot.scrollLeft + remainingX));
      const nextScrollTop = Math.max(0, Math.min(maxScrollTop, scrollRoot.scrollTop + remainingY));

      if (nextScrollLeft !== scrollRoot.scrollLeft || nextScrollTop !== scrollRoot.scrollTop) {
        event.preventDefault();
        scrollRoot.scrollLeft = nextScrollLeft;
        scrollRoot.scrollTop = nextScrollTop;
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);
};
