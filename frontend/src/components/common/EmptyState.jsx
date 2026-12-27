import { Button, Card, Typography } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';

export default function EmptyState({ title, subtitle, actionLabel, onAction }) {
  return (
    <Card sx={{ p: 5, textAlign: 'center' }}>
      <ForumOutlinedIcon sx={{ fontSize: 40, mb: 1, color: 'text.secondary' }} />
      <Typography variant="h6">{title}</Typography>
      {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      {actionLabel && (
        <Button variant="contained" sx={{ mt: 2 }} onClick={onAction}>{actionLabel}</Button>
      )}
    </Card>
  );
}
