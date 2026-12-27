import { AuthProvider } from './AuthContext.jsx';
import { UiProvider } from './UiContext.jsx';

export function AppProviders({ children }) {
  return (
    <UiProvider>
      <AuthProvider>{children}</AuthProvider>
    </UiProvider>
  );
}
