import { useCallback, useEffect, useState } from 'react';

export const useResizablePanels = ({ min = 180, max = 520, initial = 290 } = {}) => {
  const [height, setHeight] = useState(initial);
  const [dragging, setDragging] = useState(false);

  const startDragging = useCallback((event) => {
    event.preventDefault();
    setDragging(true);
  }, []);

  useEffect(() => {
    if (!dragging) {
      return undefined;
    }

    const onMove = (event) => {
      const next = window.innerHeight - event.clientY;
      setHeight(Math.min(max, Math.max(min, next)));
    };

    const onUp = () => setDragging(false);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging, max, min]);

  return { height, dragging, startDragging };
};
