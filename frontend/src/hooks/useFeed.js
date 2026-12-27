import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

const PAGE_SIZE = 8;

/** Cursor-paginated feed state for a given set of query params. */
export function useFeed(params) {
  const key = new URLSearchParams(params).toString();
  const [state, setState] = useState({ posts: [], cursor: null, loading: true, error: null });
  const request = useRef({ controller: null, busy: false });

  const load = useCallback(
    async (cursor) => {
      // A new first page cancels whatever was in flight (e.g. a tab switch).
      if (cursor && request.current.busy) return;
      request.current.controller?.abort();
      const controller = new AbortController();
      request.current = { controller, busy: true };
      setState((s) => ({ ...s, posts: cursor ? s.posts : [], loading: true, error: null }));

      try {
        const query = { ...Object.fromEntries(new URLSearchParams(key)), limit: PAGE_SIZE };
        if (cursor) query.cursor = cursor;
        const data = await api.posts(query, controller.signal);
        setState((s) => {
          const known = new Set(cursor ? s.posts.map((p) => p.id) : []);
          const fresh = data.posts.filter((p) => !known.has(p.id));
          return { posts: cursor ? [...s.posts, ...fresh] : fresh, cursor: data.nextCursor, loading: false, error: null };
        });
        request.current.busy = false;
      } catch (error) {
        if (error.name === 'AbortError') return;
        request.current.busy = false;
        setState((s) => ({ ...s, loading: false, error: error.message }));
      }
    },
    [key],
  );

  useEffect(() => {
    load();
    return () => request.current.controller?.abort();
  }, [load]);

  const loadMore = useCallback(() => state.cursor && load(state.cursor), [load, state.cursor]);
  const retry = useCallback(() => load(state.posts.length ? state.cursor : undefined), [load, state]);

  const prepend = useCallback((post) => setState((s) => ({ ...s, posts: [post, ...s.posts] })), []);
  const update = useCallback(
    (id, change) =>
      setState((s) => ({
        ...s,
        posts: s.posts.map((p) => (p.id === id ? { ...p, ...(typeof change === 'function' ? change(p) : change) } : p)),
      })),
    [],
  );
  const remove = useCallback((id) => setState((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== id) })), []);

  return { ...state, hasMore: Boolean(state.cursor), loadMore, retry, prepend, update, remove };
}
