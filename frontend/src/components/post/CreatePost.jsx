import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Box, Button, Card, CircularProgress, IconButton, InputBase, Popover, Stack, Typography } from '@mui/material';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import StarsIcon from '@mui/icons-material/Stars';
import { api } from '../../api/client.js';
import { useUi } from '../../context/UiContext.jsx';
import { resizeImage } from '../../utils/resizeImage.js';

const EMOJIS = ['😀', '😂', '😍', '🥳', '😎', '🤔', '😅', '🙌', '👏', '🔥', '✨', '🎉', '❤️', '💯', '🚀', '🌄', '☕', '🎵', '💻', '📸', '🌱', '🏆', '👍', '🙏'];
const MAX_LENGTH = 2000;

/** Composer for a text post, an image post, or both. */
const CreatePost = forwardRef(function CreatePost({ onCreated, showBonus }, ref) {
  const { notify } = useUi();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [posting, setPosting] = useState(false);
  const textRef = useRef(null);
  const fileRef = useRef(null);
  const cardRef = useRef(null);

  // Lets the floating "+" button jump to the composer.
  useImperativeHandle(ref, () => ({
    focus() {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      textRef.current.focus({ preventScroll: true });
    },
  }));

  useEffect(() => {
    if (!image) return setPreview(null);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const pickImage = async (file) => {
    if (!file) return;
    try {
      const resized = await resizeImage(file);
      if (resized.size > 3 * 1024 * 1024) throw new Error('Image must be smaller than 3 MB');
      setImage(resized);
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const submit = async () => {
    const form = new FormData();
    form.append('text', text.trim());
    if (image) form.append('image', image);
    setPosting(true);
    try {
      const data = await api.createPost(form);
      setText('');
      setImage(null);
      onCreated(data.post);
      notify('Your post is live');
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setPosting(false);
    }
  };

  const canPost = Boolean(text.trim() || image) && !posting;

  return (
    <Card
      ref={cardRef}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); pickImage(e.dataTransfer.files[0]); }}
      sx={{ p: { xs: 2, sm: 2.5 }, ...(dragging && { borderColor: 'primary.main', borderStyle: 'dashed' }) }}
    >
      <Typography variant="h6" component="h2">Create Post</Typography>

      {showBonus && (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 1.5, px: 1.5, py: 1, borderRadius: '14px', color: 'warning.main', border: '1px solid rgba(245,158,11,.4)', bgcolor: 'rgba(245,158,11,.11)' }}>
          <StarsIcon fontSize="small" />
          <Typography variant="body2" sx={{ fontWeight: 700 }}>First post of the day gets +100 Points!</Typography>
        </Stack>
      )}

      <InputBase
        inputRef={textRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => e.clipboardData.files[0] && pickImage(e.clipboardData.files[0])}
        onKeyDown={(e) => (e.ctrlKey || e.metaKey) && e.key === 'Enter' && canPost && submit()}
        placeholder="What's on your mind?"
        multiline
        minRows={2}
        fullWidth
        inputProps={{ maxLength: MAX_LENGTH, 'aria-label': 'Post text' }}
        sx={{ mt: 1.5, pb: 1, fontSize: 17, borderBottom: '1px solid', borderColor: 'divider' }}
      />

      {preview && (
        <Box sx={{ position: 'relative', mt: 1.5 }}>
          <Box component="img" src={preview} alt="Selected upload" sx={{ width: '100%', maxHeight: 320, objectFit: 'cover', borderRadius: '14px', display: 'block' }} />
          <IconButton aria-label="Remove image" onClick={() => setImage(null)} sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,.6)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,.8)' } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" hidden onChange={(e) => { pickImage(e.target.files[0]); e.target.value = ''; }} />

      <Stack direction="row" sx={{ alignItems: 'center', mt: 1.25 }}>
        <IconButton color="primary" aria-label="Add photo" onClick={() => fileRef.current.click()}>
          <CameraAltOutlinedIcon />
        </IconButton>
        <IconButton color="primary" aria-label="Add emoji" onClick={(e) => setEmojiAnchor(e.currentTarget)}>
          <EmojiEmotionsOutlinedIcon />
        </IconButton>
        {text.length > MAX_LENGTH * 0.8 && (
          <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>{MAX_LENGTH - text.length} left</Typography>
        )}
        <Box sx={{ flex: 1 }} />
        <Button variant="outlined" color="inherit" size="large" disabled={!canPost} onClick={submit} startIcon={posting ? <CircularProgress size={18} color="inherit" /> : <SendRoundedIcon />}>
          Post
        </Button>
      </Stack>

      <Popover open={Boolean(emojiAnchor)} anchorEl={emojiAnchor} onClose={() => setEmojiAnchor(null)}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', p: 1 }}>
          {EMOJIS.map((emoji) => (
            <IconButton key={emoji} onClick={() => setText((t) => t + emoji)} aria-label={`Insert ${emoji}`}>{emoji}</IconButton>
          ))}
        </Box>
      </Popover>
    </Card>
  );
});

export default CreatePost;
