import { Avatar } from '@mui/material';

const GRADIENTS = [
  ['#ff9a1f', '#f4437a'],
  ['#1677ff', '#8b5cf6'],
  ['#10b981', '#0ea5e9'],
  ['#f59e0b', '#ef4444'],
  ['#ec4899', '#8b5cf6'],
  ['#06b6d4', '#2563eb'],
];

/** Initials on a colour that is stable for each username. */
export default function UserAvatar({ name, username, size = 44, sx }) {
  const hash = [...(username || '?')].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [from, to] = GRADIENTS[hash % GRADIENTS.length];
  const initials = (name || username || '?').split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();

  return (
    <Avatar
      sx={{ width: size, height: size, fontSize: size * 0.36, fontWeight: 800, color: '#fff', background: `linear-gradient(135deg, ${from}, ${to})`, ...sx }}
    >
      {initials}
    </Avatar>
  );
}
