import { useEffect, useRef } from 'react';
import { Alert, Button, Typography } from '@mui/material';
import EmptyState from '../common/EmptyState.jsx';
import PostCard from './PostCard.jsx';
import PostSkeleton from './PostSkeleton.jsx';

/** Renders a feed from useFeed() and fetches the next page as the end approaches. */
export default function PostList({ feed, onActivity, empty }) {
  const { posts, loading, error, hasMore, loadMore, retry, update, remove } = feed;
  const sentinel = useRef(null);

  useEffect(() => {
    if (!hasMore || loading || error || !sentinel.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(),
      { rootMargin: '600px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, loading, error, loadMore]);

  return (
    <>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onChange={update} onDelete={remove} onActivity={onActivity} />
      ))}
      {loading && (
        <>
          <PostSkeleton />
          {!posts.length && <PostSkeleton />}
        </>
      )}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>{error}</Alert>
      )}
      {!loading && !error && !posts.length && <EmptyState {...empty} />}
      {hasMore && <div ref={sentinel} style={{ height: 1 }} />}
      {!hasMore && !loading && posts.length > 0 && (
        <Typography align="center" color="text.secondary" variant="body2">You're all caught up ✨</Typography>
      )}
    </>
  );
}
