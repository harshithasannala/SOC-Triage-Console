# SOC triage console

A dark-mode console for security analysts who triage alerts through eight-hour shifts. It has an alert queue, an alert view with an evidence timeline, cases and a shift dashboard. It runs on a mock API with 500 synthetic alerts, and engineers can connect it to a real backend.

**Design in Figma:** [design file](https://www.figma.com/design/zfRapuCaw3f8eQynGD4XWE/SOC-triage-console?node-id=2-1773) and [clickable prototype](https://www.figma.com/proto/zfRapuCaw3f8eQynGD4XWE/SOC-triage-console?node-id=2-4283&scaling=scale-down-width&content-scaling=fixed&starting-point-node-id=2%3A4283&show-proto-sidebar=1&page-id=2%3A1773). Choose the screen size in the panel on the left of the prototype.

## Install and start

You need [Node.js](https://nodejs.org) 22.12 or newer. Check with `node --version`. Internet access is needed for the first step only.

1. Unzip the release and open a terminal in the `soc-triage-console` folder, the one that contains `package.json`.
2. Install the packages. This takes one to three minutes.

   ```
   npm ci
   ```

3. Build and start the console.

   ```
   npm start
   ```

4. Open <http://localhost:4180> in Chrome or Edge. It works on phones, tablets and desktops.

Stop it with Ctrl+C. Your changes are kept in `data/state.json` and are there the next time you start.

## Triage an alert with the keyboard

1. Press `2` to open the alert queue. The most urgent alerts are at the top.
2. Press `J` and `K`, or the arrow keys, to move down and up. Press `Enter` to open an alert.
3. Read what happened, the evidence and the next steps.
4. Press `A` to assign the alert to yourself.
5. Press `C` to close it, `1`, `2` or `3` to choose the outcome, and `Enter` to confirm.
6. Press `U` within 10 seconds if you closed the wrong alert. It goes back to its old status and assignee.
7. Press `J` for the next alert, or `B` to go back to the queue.

To find an alert, press `/`, type a word and press `Enter` to go to the results. Choose one with the arrow keys and press `Enter` again to open it. To act on several alerts, press `X` on each one in the queue and then `A`, `E` or `C`. Press `?` to see every shortcut. You can turn single-key shortcuts off in the same window.

## Screens

| Screen | Use it to |
| --- | --- |
| Dashboard | See what is overdue, what to take first, which rules to tune, and copy a handover message |
| Alert queue | Search, filter, sort and act on one or many alerts |
| Alert | Check the evidence, take notes, assign, add to a case, close or reopen |
| Cases | Work on related alerts together, with tasks, notes and history |
| System | Check the service, import alerts, switch test scenarios, reset the data |

"Response" in the queue shows the time left to take an alert: 15 minutes for critical, 1 hour for high, 4 hours for medium, 24 hours for low and 3 days for info. To change these targets, edit `RESPONSE_TARGET_MINUTES` in `shared/types.ts`.

## Import your own alerts

Go to **System**, click the dashed area and select a JSON file, or drop the file there. `examples/new-alerts.json` is ready to try.

```json
[
  {
    "title": "Unknown service installed on SRV-APP03",
    "severity": "high",
    "source": "endpoint",
    "host": "SRV-APP03",
    "createdAt": "2026-12-22T09:12:00Z"
  }
]
```

- `severity` is `critical`, `high`, `medium`, `low` or `info`.
- `source` is `endpoint`, `identity`, `email`, `network`, `cloud` or `dns`.
- `createdAt` needs a time zone, such as the `Z` above.
- `id`, `description`, `rule`, `ip`, `user`, `nextSteps` and `evidence` are optional.

If anything in the file is wrong, nothing is imported and the console lists every problem.

## See the loading, empty and error states

Go to **System** and change **Scenario** to Slow, No data or Failing. Then open any screen. A bar at the top shows that a scenario is on and has a button to return to normal.

You can also do this from a terminal:

```
curl -X PUT http://localhost:4180/api/scenario -H "Content-Type: application/json" -d "{\"scenario\":\"error\"}"
```

In Windows PowerShell:

```
Invoke-RestMethod -Method Put -Uri http://localhost:4180/api/scenario -ContentType application/json -Body '{"scenario":"error"}'
```

## Component library

```
npm run storybook
```

Storybook opens at <http://localhost:6006>. It documents each component, the design rules and the contrast of every colour pair. `npm run build:storybook` writes a static copy to `dist-storybook`.

The design files are in `design/`: wireframes, every screen for desktop, large monitor (1920), tablet and phone, `component-sheet.svg` and `tokens.json`. The SVG files open in Figma as editable layers. `design/figma-plugin` is a Figma plugin that builds the full source in an empty file: variables, text styles, components, auto layout screens and a clickable prototype. In a file it built earlier, it adds what is missing, updates what has changed and connects the screens again. In the Figma desktop app, choose Plugins > Development > Import plugin from manifest. After changing its code in `scripts/figma/plugin`, run `npm run figma:plugin`. After changing the screens, run `npm run build:static` and `npm run figma` to export them again.

## Deploy without a server

```
npm run build:static
```

This writes `dist-static`, which runs on any static host such as Netlify, Vercel or GitHub Pages. The mock API runs inside the page, and each visitor's changes stay in their own browser. The files must be served over HTTP. Opening `index.html` from the disk does not work.

## Configure

| Setting | Default | Meaning |
| --- | --- | --- |
| `PORT` | `4180` | Port used by `npm start` |
| `HOST` | `127.0.0.1` | Address to listen on. The mock API has no sign-in, so keep the default unless the network is trusted |
| `DATA_FILE` | `data/state.json` | Where changes are saved |
| `VITE_API_URL` | `/api` | Address of the API, read when the console is built |

Set them before the command. For example, in PowerShell: `$env:PORT=5000; npm start`. In macOS and Linux: `PORT=5000 npm start`.

To connect a real backend, implement the endpoints in [docs/API.md](docs/API.md) and build with `VITE_API_URL`.

## Test

| Command | Checks |
| --- | --- |
| `npm test` | Contrast, API rules, times and components |
| `npm run test:contrast` | Only the WCAG AA contrast of every colour pair |
| `npm run test:e2e` | Whole tasks in a real browser, keyboard use, and accessibility of every screen and state |
| `npm run typecheck` and `npm run lint` | Types and code rules |

The browser tests need a browser. Run `npx playwright install chromium` once, or use an installed one by setting `PW_CHANNEL` to `chrome` or `msedge`.

## Troubleshoot

| Problem | What to do |
| --- | --- |
| `Port 4180 is already in use` | Close the other program or set `PORT` to another number |
| `npm` or `node` is not recognized | Install Node.js, then open a new terminal |
| PowerShell says running scripts is disabled | Use Command Prompt, or type `npm.cmd` in place of `npm` |
| `npm ci` shows `EBADENGINE` warnings | They come from development tools and do not stop the console. Node.js 22.18 or newer removes them |
| The console says the connection is lost | Check that the terminal running `npm start` is still open |
| The screens show errors or no data on purpose | A test scenario is on. Choose **Return to normal** in the bar at the top |
| You want the original alerts back | Go to **System** and choose **Reset sample data** |

The server writes one JSON line per request to the terminal. Lines with `"level":"error"` explain failures. `http://localhost:4180/api/health` shows whether the service is running.

## Uninstall

Stop the console and delete the `soc-triage-console` folder. Nothing is installed anywhere else. If you used the static build, clear the site data for its address in your browser.

## How the code is organised

| Folder | Contents |
| --- | --- |
| `shared/` | Data types and time rules used by both the console and the API |
| `mock-api/core/` | The API itself. It runs in Node and in the browser |
| `mock-api/generate/` | The script that writes the sample alerts (`npm run generate`) |
| `src/design/` | Design tokens and their documentation |
| `src/components/` | Reusable components, each with its styles and stories |
| `src/screens/` | The screens |
| `src/app/` | Layout, routes, shortcuts and the current analyst |
| `src/api/` | Requests and caching |
| `tests/` | Unit and browser tests |

More detail: [design rationale](docs/DESIGN-RATIONALE.md), [usability test](docs/USABILITY-TEST.md), [AI task review](docs/AI-TASK-REVIEW.md), [design audit](docs/DESIGN-AUDIT.md), [API](docs/API.md) and [changes](CHANGELOG.md).

## How we worked: designer and AI assistant

This project is joint work between me, the designer, and Claude Code, which I used as my work and research assistant. We worked in rounds: I looked at a result and said what should change, the assistant built it, and I tried it again.

| Part | My work | The assistant's work |
| --- | --- | --- |
| Design | Reviewed the screens and decided what to change, such as the layout, the popups and the shortcuts window | Suggested options and worked them out in detail |
| Console | Tried it, reported problems and decided how it should behave, such as what `Enter` does in the search | Wrote the code and the automated tests |
| Figma | Built the file with the plugin, set the popup backgrounds and checked the prototype | Wrote the plugin |
| Usability test | Found two people, ran the test and noted where they got stuck | Prepared the tasks and wrote up the results |
| Documents | Gave the facts and checked the text | Wrote the drafts |

## Limits

- All alerts, people, hosts and domains are invented. Addresses use ranges reserved for documentation.
- There is no sign-in. The menu at the top right chooses which analyst you act as.
- The console has a dark theme only. The tokens are named so a light theme can be added.
