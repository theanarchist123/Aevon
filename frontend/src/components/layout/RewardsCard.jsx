import { Box, Card, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import FavoriteIcon from '@mui/icons-material/Favorite';

function Task({ icon, tone, title, subtitle, badge, progress, onClick }) {
  return (
    <Box
      component={onClick ? 'button' : 'div'}
      onClick={onClick}
      sx={{ display: 'block', width: '100%', textAlign: 'left', font: 'inherit', color: 'inherit', p: 1.5, borderRadius: '18px', border: `1px solid ${tone}55`, bgcolor: `${tone}17`, cursor: onClick ? 'pointer' : 'default' }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: tone, color: '#fff' }}>{icon}</Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 800 }}>{title}</Typography>
          <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
        </Box>
        <Chip label={badge} size="small" sx={{ bgcolor: tone, color: '#fff', fontWeight: 800 }} />
      </Stack>
      {progress !== undefined && <LinearProgress variant="determinate" value={progress} aria-label="Engagement progress" sx={{ mt: 1.25, height: 6, borderRadius: '14px' }} />}
    </Box>
  );
}

export default function RewardsCard({ rewards, onCompose }) {
  if (!rewards) return null;
  const { postedToday, engaged, engagementLimit, engagement, firstPost, left } = rewards;

  return (
    <Card>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', p: 2, color: '#fff', background: 'linear-gradient(105deg, #101a3d, #1e3a8a 55%, #3b2a86)' }}>
        <Box sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#facc15', color: '#7c2d12', boxShadow: '0 0 0 4px rgba(250,204,21,.3)' }}>
          <AutoAwesomeIcon />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, lineHeight: 1.25 }}>Daily Social Rewards</Typography>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>Complete tasks to earn bonus points</Typography>
        </Box>
        <Chip color="success" label={left ? `+${left} Pts Left` : 'All done 🎉'} sx={{ fontWeight: 800 }} />
      </Stack>
      <Stack spacing={1.25} sx={{ p: 1.5 }}>
        <Task
          tone="#f59e0b"
          icon={<EditSquareIcon fontSize="small" />}
          title="Publish Your 1st Post"
          subtitle={postedToday ? 'Completed for today' : `Share a post today & get +${firstPost} points`}
          badge={postedToday ? '✓' : `+${firstPost}`}
          onClick={postedToday ? undefined : onCompose}
        />
        <Task
          tone="#2563eb"
          icon={<FavoriteIcon fontSize="small" />}
          title="Like & Comment on Posts"
          subtitle={`+${engagement} pts per post · do both on the same post`}
          badge={`${engaged} / ${engagementLimit}`}
          progress={(engaged / engagementLimit) * 100}
        />
      </Stack>
    </Card>
  );
}
