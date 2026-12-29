# Design audit

This is **not a usability test**. An AI assistant (Claude Code) checked the console on 28 December 2026 against a list of design rules for interaction, layout, text, accessibility and movement. It is a self-review, because the same assistant wrote the code.

- **Who it was checked for:** trained analysts who use it all day, mostly with a keyboard
- **Target:** WCAG 2.2 AA
- **Checked:** seven screens at 1440 × 900, 820 × 1180 and 390 × 844, in a running browser

## Found and fixed

| Problem | Importance | Fix |
| --- | --- | --- |
| Buttons did not react when pressed, and windows and messages appeared without any movement | Major | Buttons shrink slightly, and windows and messages fade in within 0.2 seconds. Nothing moves if the system asks for less motion |
| On a touch tablet, buttons and fields were only 32 pixels high | Major | At least 44 pixels on every touch screen |
| On tablets and phones, only the title of an alert or case opened it | Minor | A tap anywhere on the card opens it. The checkbox has a larger area for a finger |
| After closing alerts, there was no "Undo" in the message | Minor | The message has an Undo button and the `U` key for 10 seconds. It puts every alert back to its old status and assignee |

## Found and not changed

| Problem | Importance | Reason |
| --- | --- | --- |
| A note that is not saved is lost when the analyst goes to another alert | Minor | Needs a decision: keep a draft or ask before leaving |
| A row that changed is not marked in the table | Minor | A message says what changed, and rows should stay still |

## Held up

Nothing was cut off or scrolled sideways, the browser reported no errors, and the automated accessibility check found no problems. Severity and status use words and shapes as well as colour. Every screen has a loading, an empty and an error state.

## Not checked

A real screen reader, a real tablet or phone, and how analysts use the console during a shift.
