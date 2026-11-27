import { useEffect, useState } from 'react';

/** Date courante, rafraîchie exactement au changement de seconde. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t: number;
    const tick = () => {
      setNow(new Date());
      t = window.setTimeout(tick, intervalMs - (Date.now() % intervalMs) + 5);
    };
    t = window.setTimeout(tick, intervalMs - (Date.now() % intervalMs) + 5);
    return () => clearTimeout(t);
  }, [intervalMs]);
  return now;
}
