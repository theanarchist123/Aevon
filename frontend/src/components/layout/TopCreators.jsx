import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import { api } from '../../api/client.js';
import FollowButton from '../common/FollowButton.jsx';
import UserAvatar from '../common/UserAvatar.jsx';

export default function TopCreators() {
  const [leaders, setLeaders] = useState([]);
  useEffect(() => {
    api.leaderboard().then((data) => setLeaders(data.leaders.slice(0, 4))).catch(() => {});
  }, []);
  if (!leaders.length) return null;

  return (
    <Card sx={{ p: 2 }}>
      <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Top creators</Typography>
      <Stack spacing={1.5}>
        {leaders.map((leader) => (
          <Stack key={leader.id} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <Link to={`/u/${leader.id}`} aria-label={leader.name}><UserAvatar name={leader.name} username={leader.username} size={38} /></Link>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" noWrap sx={{ fontWeight: 800 }}>{leader.name}</Typography>
              <Typography variant="caption" color="text.secondary">{leader.score} pts</Typography>
            </Box>
            <FollowButton userId={leader.id} />
          </Stack>
        ))}
      </Stack>
      <Button component={Link} to="/leaderboard" fullWidth sx={{ mt: 1.5 }}>View leaderboard</Button>
    </Card>
  );
}
