import { memo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Card, IconButton, ListItemIcon, Menu, MenuItem, Stack, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineRounded';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import LinkIcon from '@mui/icons-material/Link';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { api, assetUrl } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUi } from '../../context/UiContext.jsx';
import { timeAgo } from '../../utils/format.js';
import FollowButton from '../common/FollowButton.jsx';
import UserAvatar from '../common/UserAvatar.jsx';
import CommentSection from './CommentSection.jsx';
import LikersDialog from './LikersDialog.jsx';

function PostCard({ post, onChange, onDelete, onActivity }) {
  const { user } = useAuth();
  const { notify } = useUi();
  const [showComments, setShowComments] = useState(false);
  const [showLikers, setShowLikers] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [burst, setBurst] = useState(0);
  const likeRequest = useRef(0);
  const isMine = post.author.id === user.id;
  const iCommented = post.latestComments.some((c) => c.username === user.username);

  /** Optimistic like: update the UI first, then reconcile with the server. */
  const setLiked = async (liked) => {
    if (liked === post.likedByMe) return;
    const requestId = ++likeRequest.current;
    const others = post.likedBy.filter((name) => name !== user.username);
    const before = { likedByMe: post.likedByMe, likesCount: post.likesCount, likedBy: post.likedBy };
    onChange(post.id, {
      likedByMe: liked,
      likesCount: post.likesCount + (liked ? 1 : -1),
      likedBy: liked ? [...others, user.username] : others,
    });
    try {
      const data = await api.like(post.id, liked);
      if (requestId !== likeRequest.current) return; // a newer tap supersedes this reply
      onChange(post.id, data.post);
      onActivity?.();
    } catch (error) {
      if (requestId === likeRequest.current) onChange(post.id, before);
      notify(error.message, 'error');
    }
  };

  const doubleTap = () => {
    setBurst((n) => n + 1);
    setLiked(true);
  };

  const share = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    try {
      if (navigator.share) await navigator.share({ title: `Post by ${post.author.name}`, url });
      else {
        await navigator.clipboard.writeText(url);
        notify('Link copied to clipboard');
      }
    } catch (error) {
      if (error.name !== 'AbortError') notify('Could not share this post', 'error');
    }
  };

  const remove = async () => {
    setMenuAnchor(null);
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.deletePost(post.id);
      onDelete(post.id);
      onActivity?.();
      notify('Post deleted');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const likedByText = () => {
    const names = [...post.likedBy].reverse().slice(0, 2).map((n) => (n === user.username ? 'you' : `@${n}`));
    const rest = post.likesCount - names.length;
    return `Liked by ${names.join(', ')}${rest > 0 ? ` and ${rest} other${rest > 1 ? 's' : ''}` : ''}`;
  };

  return (
    <Card component="article" className="post-enter" sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Link to={`/u/${post.author.id}`} aria-label={`${post.author.name}'s profile`}>
          <UserAvatar name={post.author.name} username={post.author.username} size={48} />
        </Link>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component={Link} to={`/u/${post.author.id}`} noWrap sx={{ display: 'block', fontWeight: 800, color: 'text.primary', textDecoration: 'none' }}>
            {post.author.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            @{post.author.username} · {timeAgo(post.createdAt)}
          </Typography>
        </Box>
        <FollowButton userId={post.author.id} />
        <IconButton aria-label="Post options" onClick={(e) => setMenuAnchor(e.currentTarget)}>
          <MoreHorizIcon />
        </IconButton>
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
          <MenuItem onClick={() => { setMenuAnchor(null); share(); }}>
            <ListItemIcon><LinkIcon fontSize="small" /></ListItemIcon>Share link
          </MenuItem>
          {isMine && (
            <MenuItem onClick={remove} sx={{ color: 'error.main' }}>
              <ListItemIcon><DeleteOutlineIcon fontSize="small" color="error" /></ListItemIcon>Delete
            </MenuItem>
          )}
        </Menu>
      </Stack>

      {post.text && (
        <Typography sx={{ mt: 1.75, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>
      )}

      {post.imagePath && (
        <Box onDoubleClick={doubleTap} sx={{ position: 'relative', mt: 1.75, borderRadius: '18px', overflow: 'hidden', bgcolor: 'action.hover', cursor: 'pointer', userSelect: 'none' }}>
          <Box component="img" src={assetUrl(post.imagePath)} alt={post.text || `Photo by ${post.author.name}`} loading="lazy" sx={{ display: 'block', width: '100%', minHeight: 160, maxHeight: 540, objectFit: 'contain' }} />
          {burst > 0 && <FavoriteIcon key={burst} className="burst" sx={{ fontSize: 110, color: '#fff', filter: 'drop-shadow(0 6px 24px rgba(0,0,0,.5))', opacity: 0 }} />}
        </Box>
      )}

      {!isMine && (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 1.75, px: 1.5, py: 0.9, borderRadius: '14px', border: '1px solid', borderColor: 'rgba(139,92,246,.4)', bgcolor: 'rgba(139,92,246,.12)' }}>
          {post.likedByMe && iCommented ? <CheckCircleIcon fontSize="small" color="success" /> : <AutoAwesomeIcon fontSize="small" color="secondary" />}
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {post.likedByMe && iCommented ? 'Liked and commented on this post' : 'Like + Comment to earn +5 Pts'}
          </Typography>
        </Stack>
      )}

      {post.likesCount > 0 && (
        <Typography component="button" variant="body2" color="text.secondary" onClick={() => setShowLikers(true)} sx={{ mt: 1.5, p: 0, border: 0, background: 'none', cursor: 'pointer', font: 'inherit', fontSize: 14 }}>
          {likedByText()}
        </Typography>
      )}

      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1, pt: 1, borderTop: '1px solid', borderColor: 'divider', color: 'text.secondary' }}>
        <Stack direction="row" sx={{ alignItems: 'center' }}>
          <IconButton aria-label={post.likedByMe ? 'Unlike' : 'Like'} aria-pressed={post.likedByMe} onClick={() => setLiked(!post.likedByMe)} sx={{ color: post.likedByMe ? 'error.main' : 'inherit' }}>
            {post.likedByMe ? <FavoriteIcon className="heart-pop" /> : <FavoriteBorderIcon />}
          </IconButton>
          <Typography sx={{ fontWeight: 700 }}>{post.likesCount}</Typography>
        </Stack>
        <Stack direction="row" sx={{ alignItems: 'center' }}>
          <IconButton aria-label="Comments" aria-expanded={showComments} onClick={() => setShowComments((v) => !v)} sx={{ color: showComments ? 'primary.main' : 'inherit' }}>
            <ChatBubbleOutlineIcon />
          </IconButton>
          <Typography sx={{ fontWeight: 700 }}>{post.commentsCount}</Typography>
        </Stack>
        <IconButton aria-label="Share" onClick={share} sx={{ color: 'inherit' }}>
          <ShareOutlinedIcon />
        </IconButton>
      </Stack>

      <CommentSection post={post} open={showComments} onOpen={() => setShowComments(true)} onChange={onChange} onActivity={onActivity} />
      {showLikers && <LikersDialog postId={post.id} onClose={() => setShowLikers(false)} />}
    </Card>
  );
}

export default memo(PostCard);
