import { Button, Card, Typography } from '@mui/material';

export default function EmptyState({ emoji, title, subtitle, actionLabel, onAction }) {
  return (
    <Card sx={{ p: 5, textAlign: 'center' }}>
      <Typography sx={{ fontSize: 44 }} aria-hidden>{emoji}</Typography>
      <Typography variant="h6">{title}</Typography>
      {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      {actionLabel && (
        <Button variant="contained" sx={{ mt: 2 }} onClick={onAction}>{actionLabel}</Button>
      )}
    </Card>
  );
}
