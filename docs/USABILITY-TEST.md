# Usability test

## Method

Two people tried three triage tasks in the console while the observer watched. The tasks were not timed. The console keeps a history of every change, and the results below were compared with it.

- Date: 28 December 2026
- Observer: Harshitha
- Person 1, background: a neighbour of the observer with basic computer knowledge
- Person 2, background: a friend of the observer with an IT background
- Help given during the tasks: none

## Tasks

1. **Take the most urgent alert.** "Find the alert that needs attention first and assign it to yourself." Done when the alert shows the person as assignee.
2. **Assess and close with the keyboard.** "Find an alert about failed login. Open it, decide what it is, and close it. Don't use the mouse. Press ? to see the keys." Done when the alert is closed with an outcome.
3. **Group related alerts.** "Find two phishing alerts and put both in one new case." Done when a case with two alerts exists.

## Results

| Task | Person 1 | Person 2 |
| --- | --- | --- |
| 1 | Not finished. Used the Assignee filter instead of assigning the alert | Partly. Assigned an alert, but the second in the list instead of the first |
| 2 | Not finished. Got stuck after the search, and did not close the alert | Finished without getting stuck. Closed ALT-10140 as a false positive |
| 3 | Finished without getting stuck | Finished without getting stuck |

## Problems and fixes

| Problem seen | Who | Decision |
| --- | --- | --- |
| Did not know that `Enter` has to be pressed twice to open a search result: once to go to the results and once to open one | Person 1 | Kept the two steps, so an analyst can choose an alert before opening it. The shortcuts window now explains them, and the arrow keys move through the list |
| Took the Assignee filter for the way to assign an alert | Person 1 | Not changed. "Assign to me" is above the list and on every alert. To be watched in the next test |
| Assigned the second alert in the list instead of the first | Person 2 | Not changed. The reason was not recorded |
| Task 2 ended without closing the alert | Person 1 | Not changed. "Close alert" and its key `C` are at the top of every alert. The reason was not recorded, so this is the first thing to look at in the next test |

## Limits

- Two people can show clear problems but cannot prove that the design works for everyone. Both know the observer, and neither works as a security analyst.
- The sample data was not reset between the people, so they did not start from the same list. All new critical and high alerts were already closed, which made task 1 less clear.
- The shortcuts window and the search changed during the day. The arrow keys and the new explanation of `Enter` were not tested again with task 2.
