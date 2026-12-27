import { Box, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

/** Purple strip under a post that explains how to earn points from it. */
export default function EarnBar({ done, progress }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.75, px: 1.5, py: 0.9, borderRadius: '10px', border: '1px solid rgba(124,92,240,.45)', bgcolor: 'rgba(124,92,240,.14)' }}>
      {done ? <CheckCircleIcon fontSize="small" color="success" /> : <AutoAwesomeIcon fontSize="small" sx={{ color: '#a78bfa' }} />}
      <Typography variant="body2" sx={{ flex: 1, fontWeight: 600 }}>
        {done ? 'Liked and commented on this post' : 'Like + Comment to earn +5 Pts'}
      </Typography>
      {progress && <Typography variant="body2" sx={{ fontWeight: 700, color: '#a78bfa' }}>{progress}</Typography>}
    </Box>
  );
}
