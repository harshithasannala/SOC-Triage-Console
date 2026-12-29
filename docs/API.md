# API

The console calls these endpoints below `/api`. A real backend that returns the same shapes can replace the mock without changes to the screens. The types are in [`shared/types.ts`](../shared/types.ts).

## Rules

- Requests and answers are JSON. Times are ISO 8601 in UTC.
- Requests that change data need the header `X-Analyst-Id`. A real backend should take the analyst from the session instead. The console sets the header in `src/api/client.ts`.
- A failed request returns `{ "error": { "code", "message", "details" } }`. The console shows `message` to the analyst, so write it for a person.

## Alerts

| Request | Result |
| --- | --- |
| `GET /alerts` | One page of alerts: `items`, `total`, `page`, `pageSize` |
| `GET /alerts/:id` | One alert with evidence, notes and history |
| `PATCH /alerts/:id` | Changes one alert and returns it |
| `POST /alerts/bulk` | Applies one change to many alerts: `{ "ids": [], "change": {} }` |
| `POST /alerts/:id/notes` | Adds a note: `{ "text": "" }` |
| `POST /alerts/import` | Adds up to 1000 alerts, or none if any is wrong |

`GET /alerts` accepts these filters. Separate several values with commas.

| Query | Values |
| --- | --- |
| `q` | Text found in the ID, title, rule, host, user or IP address |
| `severity`, `status`, `source` | See `shared/types.ts` |
| `assignee` | An analyst ID, or `none` |
| `sort` | `priority` (open alerts first, then by severity), `newest` or `oldest` |
| `page`, `pageSize` | Whole numbers. `pageSize` is 25 by default and 100 at most |

A change can contain `status`, `assigneeId`, `caseId`, `disposition` and `note`.

- Closing needs a `disposition`: `true_positive`, `false_positive` or `benign`.
- Assigning a new alert moves it to `in_progress`.
- A bulk change is applied to all of the alerts or to none.
- Alerts cannot be added to a closed case.

## Cases

| Request | Result |
| --- | --- |
| `GET /cases` | All cases with their number of alerts |
| `POST /cases` | Opens a case: `{ "title": "", "alertIds": [] }` |
| `GET /cases/:id` | One case with its alerts |
| `PATCH /cases/:id` | Changes the status: `open`, `contained` or `closed` |
| `POST /cases/:id/notes` | Adds a note |
| `PATCH /cases/:id/tasks/:taskId` | Marks a task as done or not: `{ "done": true }` |

## Other

| Request | Result |
| --- | --- |
| `GET /dashboard` | Numbers for the current shift |
| `GET /analysts` | Everyone an alert can be assigned to |
| `GET /health` | State, version, start time and counts |
| `PUT /scenario` | Mock only. `normal`, `slow`, `empty` or `error` |
| `POST /reset` | Mock only. Restores the sample data |
