import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { api } from '../api/client.js';
import EmptyState from '../components/common/EmptyState.jsx';
import PostCard from '../components/post/PostCard.jsx';
import PostSkeleton from '../components/post/PostSkeleton.jsx';

/** Target of shared links. */
export default function PostPage() {
  const { id } = useParams();
  const { refreshRewards } = useOutletContext();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setPost(null);
    setError(null);
    api.post(id).then((data) => setPost(data.post)).catch((e) => setError(e.message));
  }, [id]);

  const change = useCallback((_id, update) => setPost((p) => ({ ...p, ...(typeof update === 'function' ? update(p) : update) })), []);

  return (
    <main className="column">
      <Button component={Link} to="/" startIcon={<ArrowBackIcon />} sx={{ alignSelf: 'flex-start' }}>Back to feed</Button>
      {error && <EmptyState emoji="🫥" title="Post unavailable" subtitle={error} />}
      {!error && !post && <PostSkeleton />}
      {post && <PostCard post={post} onChange={change} onDelete={() => navigate('/')} onActivity={refreshRewards} />}
    </main>
  );
}
