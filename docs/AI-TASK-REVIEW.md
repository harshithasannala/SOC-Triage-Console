# AI task review

This is **not a usability test**. No people took part. An AI assistant (Claude Code) went through the three tasks from the [usability test](USABILITY-TEST.md) in the running console, by controlling a browser. It shows steps that do not work well. It cannot show what real people understand, expect or find difficult.

- Date: 28 December 2026
- Setup: Chrome, 1440 x 900, fresh sample data

## Tasks

| Task | Path from the dashboard | Result |
| --- | --- | --- |
| 1. Take the most urgent alert | Open the first alert under "Take these first", then **Assign to me** | Worked in 2 clicks |
| 2. Find, assess and close a failed sign-in alert with the keyboard | `2`, `/`, search, `Enter`, `Enter`, `C`, `2`, `Enter` | Did not work at first. Works after the fixes below |
| 3. Put two phishing alerts in a new case | Open the queue, search, select two alerts, **Add to case**, **Open case** | Worked. The suggested title was misleading |

## Problems and fixes

| Problem | Effect | Fix |
| --- | --- | --- |
| `Enter` in the search box did not leave it | The shortcuts `J` and `C` were typed into the search as text, and `Esc` cleared the search | `Enter` now goes to the first result. The shortcuts window explains this |
| A search for "failed login" found nothing | The console says "sign-in", but many people say "login" | "Login", "log in", "logon" and "sign in" now also find sign-in alerts |
| The suggested title for a case with several alerts named one person | A case about two people looked like a case about one | When all alerts come from one rule, the case is named after the rule |

Automated tests cover all three fixes.

## Not changed

- After alerts are added to a new case, the message shows the case number but has no link to the case. The case can be opened from **Cases**. A test with people should show whether they look for a link.
