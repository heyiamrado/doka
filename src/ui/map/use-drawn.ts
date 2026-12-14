import { useEffect, useState } from 'react';

export function useDrawn() {
  const [isDrawn, setDrawn] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDrawn(true), 600);
    return () => clearTimeout(timer);
  }, []);

  return isDrawn;
}
