import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Card, List, ListItemAvatar, ListItemButton, ListItemText, Skeleton, Typography } from '@mui/material';
import { api } from '../api/client.js';
import EmptyState from '../components/common/EmptyState.jsx';
import UserAvatar from '../components/common/UserAvatar.jsx';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.leaderboard().then((data) => setLeaders(data.leaders)).catch((e) => setError(e.message));
  }, []);

  return (
    <main className="column">
      <Card sx={{ p: 3, color: '#fff', background: 'linear-gradient(115deg,#1e3a8a,#5b21b6)' }}>
        <Typography variant="h5">🏆 Top creators</Typography>
        <Typography variant="body2" sx={{ opacity: 0.85 }}>10 points per post · 5 per like · 2 per comment received</Typography>
      </Card>
      {error && <Alert severity="error">{error}</Alert>}
      {!leaders && !error && <Skeleton variant="rounded" height={280} />}
      {leaders?.length === 0 && <EmptyState emoji="🌱" title="No rankings yet" subtitle="Publish a post to claim the top spot." />}
      {leaders?.length > 0 && (
        <Card>
          <List disablePadding>
            {leaders.map((leader, index) => (
              <ListItemButton key={leader.id} component={Link} to={`/u/${leader.id}`} divider={index < leaders.length - 1} sx={{ py: 1.5 }}>
                <Box sx={{ width: 36, fontWeight: 800, fontSize: index < 3 ? 24 : 16 }}>{MEDALS[index] || index + 1}</Box>
                <ListItemAvatar><UserAvatar name={leader.name} username={leader.username} /></ListItemAvatar>
                <ListItemText primary={leader.name} secondary={`${leader.posts} post${leader.posts === 1 ? '' : 's'} · ${leader.likes} like${leader.likes === 1 ? '' : 's'}`} slotProps={{ primary: { fontWeight: 800 } }} />
                <Typography color="primary" sx={{ fontWeight: 800 }}>{leader.score}</Typography>
              </ListItemButton>
            ))}
          </List>
        </Card>
      )}
    </main>
  );
}
