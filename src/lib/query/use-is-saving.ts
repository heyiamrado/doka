import { useIsMutating } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

const minShow = 900;

export function useIsSaving() {
  const count = useIsMutating({ predicate: (mutation) => !mutation.options.meta?.quiet });
  const [isShown, setShown] = useState(false);
  const since = useRef(0);

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => {
        since.current = Date.now();
        setShown(true);
      }, 0);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setShown(false), Math.max(minShow - (Date.now() - since.current), 0));
    return () => clearTimeout(timer);
  }, [count]);

  return isShown;
}
