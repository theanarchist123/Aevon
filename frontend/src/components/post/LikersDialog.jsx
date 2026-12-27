import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, CircularProgress, Dialog, DialogTitle, List, ListItemAvatar, ListItemButton, ListItemText } from '@mui/material';
import { api } from '../../api/client.js';
import { useUi } from '../../context/UiContext.jsx';
import UserAvatar from '../common/UserAvatar.jsx';

export default function LikersDialog({ postId, onClose }) {
  const { notify } = useUi();
  const [users, setUsers] = useState(null);

  useEffect(() => {
    api.likes(postId).then((data) => setUsers(data.users)).catch((error) => notify(error.message, 'error'));
  }, [postId, notify]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 800 }}>Liked by</DialogTitle>
      {users ? (
        <List sx={{ pt: 0 }}>
          {users.map((liker) => (
            <ListItemButton key={liker.id} component={Link} to={`/u/${liker.id}`} onClick={onClose}>
              <ListItemAvatar><UserAvatar username={liker.username} size={38} /></ListItemAvatar>
              <ListItemText primary={`@${liker.username}`} />
            </ListItemButton>
          ))}
        </List>
      ) : (
        <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
      )}
    </Dialog>
  );
}
