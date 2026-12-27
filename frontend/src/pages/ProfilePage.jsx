import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useParams } from 'react-router-dom';
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import { api } from '../api/client.js';
import EmptyState from '../components/common/EmptyState.jsx';
import FollowButton from '../components/common/FollowButton.jsx';
import UserAvatar from '../components/common/UserAvatar.jsx';
import PostList from '../components/post/PostList.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';

export default function ProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { refreshRewards } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const params = useMemo(() => ({ author: id }), [id]);
  const feed = useFeed(params);
  const followingThem = user.following.includes(id);

  useEffect(() => {
    setError(null);
    api.profile(id).then(setProfile).catch((e) => setError(e.message));
  }, [id, followingThem, user.following.length]);

  if (error) {
    return <main className="column"><EmptyState emoji="🫥" title="Profile unavailable" subtitle={error} /></main>;
  }
  const ready = profile?.user.id === id;

  return (
    <main className="column">
      {ready ? (
        <Card>
          <Box sx={{ height: 120, background: 'linear-gradient(120deg,#1677ff,#7c3aed 55%,#f4437a)' }} />
          <Box sx={{ px: 3, pb: 3 }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-end', mt: -5.5 }}>
              <UserAvatar name={profile.user.name} username={profile.user.username} size={88} sx={{ border: '4px solid', borderColor: 'background.paper' }} />
              <FollowButton userId={id} size="medium" />
            </Stack>
            <Typography variant="h5" sx={{ mt: 1 }}>{profile.user.name}</Typography>
            <Typography color="text.secondary">
              @{profile.user.username} · Joined {new Date(profile.user.createdAt).toLocaleDateString('en', { month: 'long', year: 'numeric' })}
            </Typography>
            <Stack direction="row" sx={{ mt: 2, textAlign: 'center' }}>
              {Object.entries(profile.stats).map(([label, value]) => (
                <Box key={label} sx={{ flex: 1 }}>
                  <Typography variant="h6">{value}</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{label}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Card>
      ) : (
        <Skeleton variant="rounded" height={300} />
      )}
      <PostList feed={feed} onActivity={refreshRewards} empty={{ emoji: '📭', title: 'No posts yet' }} />
    </main>
  );
}
