import { Box, IconButton, Typography } from '@mui/material';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';

/** Small "+5" marker shown beside an action that can still earn points. */
function Bonus({ color }) {
  return (
    <Box component="span" sx={{ ml: 1, px: 1, borderRadius: 99, fontSize: 12, fontWeight: 700, lineHeight: '20px', color, border: `1px solid ${color}66`, bgcolor: `${color}1f` }}>
      +5
    </Box>
  );
}

function Action({ label, icon, count, color = 'inherit', bonus, ...props }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <IconButton aria-label={label} sx={{ color }} {...props}>{icon}</IconButton>
      {count !== undefined && <Typography sx={{ fontWeight: 600 }}>{count}</Typography>}
      {bonus && <Bonus color={bonus} />}
    </Box>
  );
}

export default function PostActions({ liked, likes, comments, commentsOpen, showBonus, onLike, onComment, onShare }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, pt: 1, borderTop: '1px solid', borderColor: 'divider', color: 'text.secondary' }}>
      <Action
        label={liked ? 'Unlike' : 'Like'}
        aria-pressed={liked}
        onClick={onLike}
        color={liked ? 'error.main' : 'inherit'}
        icon={liked ? <FavoriteIcon className="heart-pop" /> : <FavoriteBorderIcon />}
        count={likes}
        bonus={showBonus && !liked ? '#f472b6' : null}
      />
      <Action
        label="Comments"
        aria-expanded={commentsOpen}
        onClick={onComment}
        color={commentsOpen ? 'primary.main' : 'inherit'}
        icon={<ChatOutlinedIcon />}
        count={comments}
        bonus={showBonus ? '#a78bfa' : null}
      />
      <Action label="Share" onClick={onShare} icon={<ShareOutlinedIcon />} />
    </Box>
  );
}
