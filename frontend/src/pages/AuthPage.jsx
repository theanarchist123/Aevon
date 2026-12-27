import { useState } from 'react';
import { Alert, Box, Button, Card, CircularProgress, IconButton, InputAdornment, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useAuth } from '../context/AuthContext.jsx';

const PERKS = [
  ['📸', 'Share text, photos, or both'],
  ['❤️', 'Like and comment in real time'],
  ['🏆', 'Earn daily points and climb the board'],
];
const EMPTY = { name: '', username: '', email: '', password: '' };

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
    <Box sx={{ minHeight: '100dvh', display: 'grid', alignItems: 'center', justifyContent: 'center', gridTemplateColumns: { xs: 'minmax(0, 440px)', md: 'minmax(0, 460px) minmax(0, 440px)' }, columnGap: 8, rowGap: 3, p: 2.5 }}>
      <Box>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: { xs: 'center', md: 'flex-start' } }}>
          <Box sx={{ width: 52, height: 52, borderRadius: '18px', display: 'grid', placeItems: 'center', color: '#fff', background: 'linear-gradient(135deg,#1677ff,#7c3aed)', boxShadow: '0 12px 32px rgba(22,119,255,.45)' }}>
            <AutoAwesomeIcon />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Aevon</Typography>
        </Stack>
        <Typography component="h1" sx={{ fontWeight: 800, mt: 3, fontSize: { xs: 30, md: 48 }, lineHeight: 1.12, letterSpacing: '-0.03em', textAlign: { xs: 'center', md: 'left' } }}>
          Share moments.{' '}
          <Box component="span" sx={{ background: 'linear-gradient(90deg,#1677ff,#8b5cf6,#f4437a)', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Earn rewards.</Box>
        </Typography>
        <Stack spacing={1.5} sx={{ mt: 3, display: { xs: 'none', md: 'flex' } }}>
          {PERKS.map(([emoji, text]) => (
            <Card key={text} className="post-enter" sx={{ px: 2, py: 1.5, borderRadius: '18px' }}>
              <Typography sx={{ fontWeight: 700 }}><span aria-hidden>{emoji}</span>&nbsp;&nbsp;{text}</Typography>
            </Card>
          ))}
        </Stack>
      </Box>

      <Card sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Tabs value={mode} onChange={(_e, value) => { setMode(value); setError(null); }} variant="fullWidth" sx={{ mb: 3 }}>
          <Tab value="login" label="Log in" sx={{ fontWeight: 800 }} />
          <Tab value="signup" label="Sign up" sx={{ fontWeight: 800 }} />
        </Tabs>
        <Stack component="form" spacing={2} onSubmit={submit}>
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
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy} sx={{ py: 1.4, background: 'linear-gradient(90deg,#1677ff,#7c3aed)', color: '#fff' }}>
            {busy ? <CircularProgress size={24} color="inherit" /> : signup ? 'Create account' : 'Log in'}
          </Button>
          {busy && <Typography variant="caption" color="text.secondary" align="center">The first request can take up to a minute while the free server wakes up.</Typography>}
        </Stack>
      </Card>
    </Box>
  );
}
