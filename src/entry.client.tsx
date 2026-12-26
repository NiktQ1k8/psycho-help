import { startTransition, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';

import { setupSession } from './app/api/setup-session';

const cleanupSession = setupSession();
if (import.meta.hot) import.meta.hot.dispose(cleanupSession);

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>,
  );
});
