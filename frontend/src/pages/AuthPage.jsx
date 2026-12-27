import { useState } from 'react';
import { Alert, Box, Button, Card, CircularProgress, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import FeedPreview from '../components/layout/FeedPreview.jsx';
import SegmentedToggle from '../components/common/SegmentedToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const EMPTY = { name: '', username: '', email: '', password: '' };
const MODES = [
  { id: 'login', label: 'Log in' },
  { id: 'signup', label: 'Sign up' },
];

export default function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState(EMPTY);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  const field = (name) => ({
    name,
    value: values[name],
    required: true,
    fullWidth: true,
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await authenticate(mode, values);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      <FeedPreview />

      <Box component="main" sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', maxWidth: 420, mx: 'auto', px: 3, py: 5 }}>
        <Typography sx={{ display: { md: 'none' }, mb: 5, fontSize: 28, fontWeight: 700 }}>Social</Typography>

        <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }}>
          {signup ? 'Create your account' : 'Welcome back'}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
          {signup ? 'Pick a username and start posting.' : 'Log in to see what is new on your feed.'}
        </Typography>

        <SegmentedToggle label="Log in or sign up" options={MODES} value={mode} onChange={(next) => { setMode(next); setError(null); }} />

        <Stack component="form" spacing={2} onSubmit={submit} sx={{ mt: 3 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {signup && (
            <>
              <TextField {...field('name')} label="Full name" autoComplete="name" slotProps={{ htmlInput: { maxLength: 50 } }} />
              <TextField {...field('username')} label="Username" autoComplete="username" helperText="3-20 letters, numbers or _" slotProps={{ htmlInput: { maxLength: 20, pattern: '[A-Za-z0-9_]{3,20}' } }} />
            </>
          )}
          <TextField {...field('email')} label="Email" type="email" autoComplete="email" />
          <TextField
            {...field('password')}
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={signup ? 'new-password' : 'current-password'}
            slotProps={{
              htmlInput: { minLength: 6 },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} edge="end">
                      {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy} sx={{ py: 1.4 }}>
            {busy ? <CircularProgress size={24} color="inherit" /> : signup ? 'Create account' : 'Log in'}
          </Button>
          {busy && <Typography variant="caption" color="text.secondary" align="center">The first request can take up to a minute while the free server wakes up.</Typography>}
        </Stack>
      </Box>
    </Box>
  );
}
