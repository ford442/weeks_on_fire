import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { appRoutes } from './routes/appRoutes';
import { registerDetailPrefetch } from './routes/prefetchDetails';
import { routerBasename } from './lib/basePath';
import { registerPreloadRecovery } from './lib/preloadRecovery';
import { registerServiceWorker } from './lib/serviceWorker';
import { registerWebVitals } from './lib/webVitals';
import './styles.css';

registerPreloadRecovery();

const router = createBrowserRouter(appRoutes, { basename: routerBasename() });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

registerServiceWorker();
registerWebVitals();
registerDetailPrefetch();
