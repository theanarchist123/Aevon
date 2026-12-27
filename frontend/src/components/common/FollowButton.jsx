import { useState } from 'react';
import { Button } from '@mui/material';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUi } from '../../context/UiContext.jsx';

export default function FollowButton({ userId, ...props }) {
  const { user, toggleFollow } = useAuth();
  const { notify } = useUi();
  const [busy, setBusy] = useState(false);
  if (userId === user.id) return null;
  const following = user.following.includes(userId);

  const handleClick = async () => {
    setBusy(true);
    try {
      await toggleFollow(userId);
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button size="small" variant={following ? 'contained' : 'outlined'} disabled={busy} onClick={handleClick} {...props}>
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
