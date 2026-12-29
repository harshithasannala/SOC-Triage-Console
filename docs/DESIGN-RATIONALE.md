# Design rationale

## The problem

Analysts look at alert screens for eight hours at a time. When screens are dense and inconsistent, urgent alerts are easy to miss and the work is tiring. This console aims to make the next decision obvious and quick to act on.

## Research

This is a heuristic review of the public documentation of three tools. The tools themselves were not used, so the review covers what they offer and not how they feel to work with.

| Tool | What the documentation shows | What this console does |
| --- | --- | --- |
| [Microsoft Defender incident queue](https://learn.microsoft.com/en-us/defender-xdr/incident-queue) | Ranks incidents by priority. The default view shows only new and in-progress incidents | Sorts by priority. Starts without any filter, so it is clear what each filter does, and lists closed alerts last |
| [Microsoft Sentinel triage](https://learn.microsoft.com/en-us/azure/sentinel/incident-navigate-triage) | Asks for a classification when an incident is closed and recommends a comment | Asks for one of three outcomes. The reason is optional so that closing stays fast |
| [Elastic Security alerts](https://www.elastic.co/docs/solutions/security/detect-and-alert/manage-detection-alerts) | Uses three statuses. Changes the status of many alerts from a menu above the table | Uses three statuses. Actions are always visible above the table, not in a menu |
| [TheHive cases](https://docs.strangebee.com/thehive/user-guides/analyst-corner/alerts/add-an-alert-to-an-existing-case/) | Adds alerts to an existing case from a search panel, and can block closed cases | Adds one or many alerts to a new or open case in one window. Closed cases are not offered |

## What analysts need to do

1. When I start a shift, I want to see what is late and what to take first, so that nothing urgent waits.
2. When I scan the queue, I want to judge urgency without opening each alert.
3. When I open an alert, I want the events in order and the checks to make, so that I can decide with confidence.
4. When several alerts have one cause, I want to handle them together.
5. When I hand over, I want a short summary, so that the next shift does not start from zero.

## Order of information

**Queue.** Each row answers three questions from left to right: how urgent is it, what and where is it, and is someone on it. Time left to respond has its own column because an old medium alert can matter more than a new high one.

**Alert.** The left side explains: a plain description and then the evidence in time order, ending with the alert. The right side supports the decision: next steps, details, notes and history.

**Case.** The alerts come first because they are the case. Affected hosts and users are collected from all of them.

**Dashboard.** Overdue comes first because it is the number that needs action. Everything else explains it or helps plan the shift.

The wireframes for these screens are in [`design/wireframes`](../design/wireframes).

## Decisions

| Decision | Reason | Cost |
| --- | --- | --- |
| Dark grey-blue surfaces, not black, with off-white text | Pure white on black has more contrast than reading needs and can look harsh in a dark room | Slightly less contrast. The lowest text pair is still above 4.5 to 1 |
| Severity has a word, bars and a colour | Colour alone fails for people with colour vision deficiency and on poor screens | The column is wider |
| Closing can be undone from the message for 10 seconds. The history keeps both steps, and a reason stays as a note | Mistakes are quick to fix, and a security team needs a complete record | An undone alert has two more lines in its history |
| Only presses, windows and messages move, for 0.2 seconds at most. Tables never move | Analysts need to see that something reacted, but moving rows make a list hard to read | A changed row does not draw attention to itself. A message says what changed |
| Colour is kept for severity, state and actions | If everything is coloured, a critical alert does not stand out | The screens look plain |
| Two-line rows, 25 on a page | Shows the ID and the user without more columns | About 9 rows are visible on a 900-pixel screen |
| Only the rows of the queue scroll. Filters, actions, column names and page numbers stay in place | The analyst can always see what a column means, act on an alert and go to the next page | Fewer rows are visible after scrolling. Phones and low windows have too little room, so there the page scrolls |
| Single keys for common actions | Triage repeats the same few steps hundreds of times | Can clash with speech input, so they can be turned off |
| Actions apply to the highlighted alert, or to the selected ones | One alert needs no extra selection step | The toolbar must always say what it will act on |
| Focus moves to the next row after closing | The analyst can go on without reaching for the mouse | None found so far |
| "Rules to tune" on the dashboard | False positives are a cause of fatigue, and closing outcomes already show where they come from | It depends on honest outcomes |

## Accessibility

The target is WCAG 2.2 AA. `npm run test:contrast` checks every colour pair in the tokens. `npm run test:e2e` runs axe on each screen in its normal, loading, empty and error state. Automated checks find only part of all problems, so a check with a screen reader is still recommended before real use.

## Not included

There is no light theme, sign-in or live push of new alerts. The queue refreshes every 30 seconds.
