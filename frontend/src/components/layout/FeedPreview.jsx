import { Box, Button, Card, Typography } from '@mui/material';
import UserAvatar from '../common/UserAvatar.jsx';
import EarnBar from '../post/EarnBar.jsx';
import PostActions from '../post/PostActions.jsx';
import RewardsCard from './RewardsCard.jsx';

const SAMPLE_REWARDS = { postedToday: false, engaged: 4, engagementLimit: 15, engagement: 5, firstPost: 100, left: 155 };

/**
 * Left half of the sign-in screen: the real feed components with sample data,
 * so visitors see the product itself. It is decorative and cannot be focused.
 */
export default function FeedPreview() {
  return (
    <Box inert aria-hidden sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', alignItems: 'center', p: 4, borderRight: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Box sx={{ width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography sx={{ fontSize: 30, fontWeight: 700 }}>Social</Typography>
        <RewardsCard rewards={SAMPLE_REWARDS} />

        <Card sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <UserAvatar name="Priya Nair" username="priya" size={48} />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>Priya Nair</Typography>
              <Typography variant="body2" color="text.secondary">@priya · 9 minutes ago</Typography>
            </Box>
            <Button size="small" variant="outlined">Follow</Button>
          </Box>
          <Typography sx={{ mt: 1.75 }}>First trek of the season done. The view from the top was worth every step.</Typography>
          <EarnBar progress="4/15" />
          <PostActions liked={false} likes={7} comments={5} showBonus />
        </Card>
      </Box>
    </Box>
  );
}
