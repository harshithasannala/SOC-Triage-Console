import seed from '../../mock-api/seed/database.json';
import { createMockApi } from '../../mock-api/core/api';
import { version } from '../../package.json';
import type { Database } from '../../shared/types';

const STORAGE_KEY = 'soc-console.data';

function load(): Database | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Database) : null;
  } catch (error) {
    console.error('Saved data could not be read. Starting from the sample data.', error);
    return null;
  }
}

function save(db: Database) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (error) {
    // Storage can be full or turned off. The console still works until the page is closed.
    console.error('Changes could not be saved in this browser.', error);
  }
}

/** The mock API running inside the page. Loaded only by the static build. */
export const browserApi = createMockApi({
  seed: seed as Database,
  saved: load(),
  save,
  mode: 'browser',
  version,
  onUnexpectedError: (error) => console.error(error),
});
