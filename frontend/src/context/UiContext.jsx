import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, CssBaseline, Snackbar } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { buildTheme } from '../theme.js';

const UiContext = createContext(null);
export const useUi = () => useContext(UiContext);

/** Theme mode and toast messages. */
export function UiProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('aevon.theme') || 'dark');
  const [toast, setToast] = useState(null);
  const theme = useMemo(() => buildTheme(mode), [mode]);

  useEffect(() => localStorage.setItem('aevon.theme', mode), [mode]);

  const notify = useCallback((message, severity = 'success') => setToast({ message, severity, key: Date.now() }), []);
  const toggleMode = useCallback(() => setMode((current) => (current === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ mode, toggleMode, notify }), [mode, toggleMode, notify]);

  return (
    <UiContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        {children}
        <Snackbar
          key={toast?.key}
          open={Boolean(toast)}
          autoHideDuration={3200}
          onClose={(_event, reason) => reason !== 'clickaway' && setToast(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          {toast ? (
            <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)}>
              {toast.message}
            </Alert>
          ) : undefined}
        </Snackbar>
      </ThemeProvider>
    </UiContext.Provider>
  );
}
