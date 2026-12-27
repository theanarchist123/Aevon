import { useEffect, useState } from 'react';
import { Box, Button, CircularProgress, IconButton, InputBase, Stack, Typography } from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUi } from '../../context/UiContext.jsx';
import { timeAgo } from '../../utils/format.js';
import UserAvatar from '../common/UserAvatar.jsx';

function Comment({ comment }) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ opacity: comment.pending ? 0.55 : 1 }}>
      <UserAvatar name={comment.name} username={comment.username} size={32} />
      <Box sx={{ bgcolor: 'action.hover', borderRadius: '14px', px: 1.5, py: 0.75, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 800 }}>
          @{comment.username}{' '}
          <Typography component="span" variant="caption" color="text.secondary">{timeAgo(comment.createdAt)}</Typography>
        </Typography>
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{comment.text}</Typography>
      </Box>
    </Stack>
  );
}

/** Shows the latest two comments inline; "open" loads the full thread and the composer. */
export default function CommentSection({ post, open, onOpen, onChange, onActivity }) {
  const { user } = useAuth();
  const { notify } = useUi();
  const [all, setAll] = useState(null);
  const [pending, setPending] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!open) return;
    api.comments(post.id).then((data) => setAll(data.comments)).catch((error) => notify(error.message, 'error'));
  }, [open, post.id, notify]);

  const submit = async (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;

    // Show the comment (and bump the count) immediately.
    const draft = { id: `tmp-${Date.now()}`, username: user.username, name: user.name, text: value, createdAt: new Date().toISOString(), pending: true };
    setPending((list) => [...list, draft]);
    setText('');
    onChange(post.id, (p) => ({ commentsCount: p.commentsCount + 1 }));

    try {
      const data = await api.addComment(post.id, value);
      setAll((list) => list && [...list.filter((c) => c.id !== data.comment.id), data.comment]);
      onChange(post.id, data.post);
      onActivity?.();
    } catch (error) {
      onChange(post.id, (p) => ({ commentsCount: p.commentsCount - 1 }));
      setText(value);
      notify(error.message, 'error');
    } finally {
      setPending((list) => list.filter((c) => c.id !== draft.id));
    }
  };

  const comments = [...((open && all) || post.latestComments), ...pending];
  if (!open && !comments.length) return null;

  return (
    <Stack spacing={1.25} sx={{ mt: 1.5 }}>
      {!open && post.commentsCount > comments.length && (
        <Button size="small" onClick={onOpen} sx={{ alignSelf: 'flex-start' }}>View all {post.commentsCount} comments</Button>
      )}
      {open && !all && <CircularProgress size={20} sx={{ alignSelf: 'center' }} />}
      <Stack spacing={1.25} sx={{ maxHeight: 340, overflowY: 'auto' }}>
        {comments.map((comment) => <Comment key={comment.id} comment={comment} />)}
      </Stack>
      {open && (
        <Stack component="form" onSubmit={submit} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <UserAvatar name={user.name} username={user.username} size={32} />
          <InputBase value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" autoFocus fullWidth inputProps={{ maxLength: 500, 'aria-label': 'Write a comment' }} sx={{ px: 2, py: 0.5, border: '1px solid', borderColor: 'divider', borderRadius: 99 }} />
          <IconButton type="submit" color="primary" disabled={!text.trim()} aria-label="Send comment">
            <SendRoundedIcon />
          </IconButton>
        </Stack>
      )}
    </Stack>
  );
}
