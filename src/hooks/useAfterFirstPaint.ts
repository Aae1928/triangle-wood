import { useEffect, useState } from 'react';

export const useAfterFirstPaint = () => {
  const [hasPainted, setHasPainted] = useState(false);

  useEffect(() => {
    let secondFrame: number | undefined;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setHasPainted(true));
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame !== undefined) window.cancelAnimationFrame(secondFrame);
    };
  }, []);

  return hasPainted;
};
