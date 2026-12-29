import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AlertChange, AlertSummary, CaseStatus } from '../../shared/types';
import { api } from './client';

const REFRESH_MS = 30_000;

export const useHealth = () => useQuery({ queryKey: ['health'], queryFn: api.health, refetchInterval: REFRESH_MS });

export const useAnalysts = () => useQuery({ queryKey: ['analysts'], queryFn: api.analysts, staleTime: Infinity });

export const useDashboard = () =>
  useQuery({ queryKey: ['dashboard'], queryFn: api.dashboard, refetchInterval: REFRESH_MS });

/** Keeps the current rows on screen while the next page or filter loads. */
export const useAlerts = (query: string) =>
  useQuery({
    queryKey: ['alerts', query],
    queryFn: () => api.alerts(query),
    refetchInterval: REFRESH_MS,
    placeholderData: keepPreviousData,
  });

export const useAlert = (id: string) => useQuery({ queryKey: ['alert', id], queryFn: () => api.alert(id) });

export const useCases = () => useQuery({ queryKey: ['cases'], queryFn: api.cases });

export const useCase = (id: string) => useQuery({ queryKey: ['case', id], queryFn: () => api.case(id) });

/**
 * One change can affect the queue, an alert, its case and the dashboard,
 * so everything on screen is refreshed after each change.
 */
function useChange<Input, Result>(run: (input: Input) => Promise<Result>) {
  const client = useQueryClient();
  return useMutation({ mutationFn: run, onSuccess: () => client.invalidateQueries() });
}

export const useChangeAlerts = () =>
  useChange(({ ids, change }: { ids: string[]; change: AlertChange }) => api.changeAlerts(ids, change));

/** Puts alerts back to how they were before they were closed. Alerts with the same old values share a request. */
async function restoreAlerts(before: AlertSummary[]) {
  const groups = new Map<string, { ids: string[]; change: AlertChange }>();
  for (const { id, status, assigneeId, disposition } of before) {
    const change: AlertChange = { status, assigneeId, disposition: disposition ?? undefined };
    const key = JSON.stringify(change);
    const group = groups.get(key) ?? { ids: [], change };
    group.ids.push(id);
    groups.set(key, group);
  }
  for (const { ids, change } of groups.values()) await api.changeAlerts(ids, change);
}

export function useRestoreAlerts() {
  const client = useQueryClient();
  // Also refreshed after an error, because some of the alerts may be back already.
  return useMutation({ mutationFn: restoreAlerts, onSettled: () => client.invalidateQueries() });
}

export const useAddAlertNote = (id: string) => useChange((text: string) => api.addAlertNote(id, text));

export const useCreateCase = () =>
  useChange(({ title, alertIds }: { title: string; alertIds: string[] }) => api.createCase(title, alertIds));

export const useChangeCaseStatus = (id: string) =>
  useChange((status: CaseStatus) => api.changeCaseStatus(id, status));

export const useAddCaseNote = (id: string) => useChange((text: string) => api.addCaseNote(id, text));

export const useSetCaseTask = (id: string) =>
  useChange(({ taskId, done }: { taskId: string; done: boolean }) => api.setCaseTask(id, taskId, done));

export const useImportAlerts = () => useChange(api.importAlerts);

export const useSetScenario = () => useChange(api.setScenario);

export const useResetData = () => useChange(api.reset);
