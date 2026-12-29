import { useEffect } from 'react';

/** Names the browser tab, so analysts can tell several open alerts apart. */
export function useScreenTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | SOC triage`;
  }, [title]);
}
