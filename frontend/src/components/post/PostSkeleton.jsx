import { Box, Card, Skeleton, Stack } from '@mui/material';

export default function PostSkeleton() {
  return (
    <Card sx={{ p: 2.5 }} aria-hidden>
      <Stack direction="row" spacing={1.5} sx={{ mb: 2 }}>
        <Skeleton variant="circular" width={44} height={44} />
        <Box sx={{ flex: 1 }}>
          <Skeleton width="40%" />
          <Skeleton width="25%" />
        </Box>
      </Stack>
      <Skeleton width="90%" />
      <Skeleton variant="rounded" height={200} sx={{ mt: 1 }} />
    </Card>
  );
}
