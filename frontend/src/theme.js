import { createTheme } from '@mui/material/styles';

/** Navy/blue palette inspired by the TaskPlanet social page, with a light variant. */
export function buildTheme(mode) {
  const dark = mode === 'dark';
  const divider = dark ? 'rgba(130,150,200,0.17)' : 'rgba(20,35,80,0.10)';

  return createTheme({
    palette: {
      mode,
      primary: { main: '#1677ff' },
      secondary: { main: '#8b5cf6' },
      warning: { main: '#f59e0b', contrastText: '#fff' },
      success: { main: '#10b981', contrastText: '#fff' },
      error: { main: '#f4437a' },
      background: { default: dark ? '#080d1c' : '#eef2fb', paper: dark ? '#0e1527' : '#ffffff' },
      text: { primary: dark ? '#f4f6ff' : '#111a33', secondary: dark ? '#93a0bd' : '#5b6785' },
      divider,
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
      button: { textTransform: 'none', fontWeight: 700 },
      h5: { fontWeight: 800, letterSpacing: '-0.02em' },
      h6: { fontWeight: 800, letterSpacing: '-0.01em' },
    },
    components: {
      MuiCssBaseline: { styleOverrides: { body: { '--line': divider } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 24, borderColor: divider } },
      },
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 999 } } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 14 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 24 } } },
    },
  });
}
