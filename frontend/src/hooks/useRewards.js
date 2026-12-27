import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { startOfToday } from '../utils/format.js';

/** Today's points for the signed-in user; call refresh() after activity. */
export function useRewards() {
  const [rewards, setRewards] = useState(null);
  const refresh = useCallback(() => {
    api.rewards(startOfToday()).then(setRewards).catch(() => {}); // non-critical widget
  }, []);
  useEffect(refresh, [refresh]);
  return { rewards, refresh };
}
