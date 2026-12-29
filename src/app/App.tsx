import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequestError } from '../api/client';
import { ToastProvider } from '../components/Toast';
import { AlertScreen } from '../screens/AlertScreen';
import { CaseScreen } from '../screens/CaseScreen';
import { CasesScreen } from '../screens/CasesScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { NotFoundScreen } from '../screens/NotFoundScreen';
import { QueueScreen } from '../screens/QueueScreen';
import { SystemScreen } from '../screens/SystemScreen';
import { Layout } from './Layout';

/** Tries once more when the service or the connection fails. A wrong request is never repeated. */
const shouldRetry = (failures: number, error: Error) =>
  failures < 1 && !(error instanceof RequestError && error.status >= 400 && error.status < 500);

export function App() {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: shouldRetry, retryDelay: 500 } } }),
  );
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>
        {/* Addresses after # work on any static host without server rules. */}
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardScreen />} />
              <Route path="/alerts" element={<QueueScreen />} />
              <Route path="/alerts/:id" element={<AlertScreen />} />
              <Route path="/cases" element={<CasesScreen />} />
              <Route path="/cases/:id" element={<CaseScreen />} />
              <Route path="/system" element={<SystemScreen />} />
              <Route path="*" element={<NotFoundScreen />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </QueryClientProvider>
  );
}
