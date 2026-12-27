import { Avatar } from '@mui/material';

const COLORS = ['#e8780c', '#2563eb', '#0d9488', '#b45309', '#be185d', '#6d4fd6'];

/** Initials on a colour that is stable for each username. */
export default function UserAvatar({ name, username, size = 44, sx }) {
  const hash = [...(username || '?')].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const color = COLORS[hash % COLORS.length];
  const initials = (name || username || '?').split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

  return (
    <Avatar
      sx={{ width: size, height: size, fontSize: size * 0.36, fontWeight: 700, color: '#fff', bgcolor: color, ...sx }}
    >
      {initials}
    </Avatar>
  );
}
