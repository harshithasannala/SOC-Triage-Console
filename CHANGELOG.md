# Changelog

This project uses [semantic versioning](https://semver.org).

## 1.0.0 - 2026-12-29

First release.

- Alert queue with search, filters, sorting, keyboard navigation and bulk actions
- Alert view with an evidence timeline, next steps, notes, history and closing outcomes
- Only the rows of the queue scroll, and the numbers of the dashboard stay in place, except on phones and in low windows
- The dashboard has the same space on the left, right and bottom, with the scroll bar in the margin
- A click anywhere on a row or a linked number opens it, not only a click on the text
- Column names are as large as the values, bold and on a lighter strip
- Page numbers below the queue, always with the first, the last and the current page
- Undo after closing one or many alerts, with a button or the `U` key
- Cases with tasks, notes, history, and affected hosts and users
- Shift dashboard with overdue alerts, workload, rules to tune and a handover message
- System screen with service health, alert import, test scenarios and data reset
- Responsive layout from 320 pixels: tables become cards on tablets, and phones get a menu, their own filters and larger buttons, and text and spacing grow on large monitors
- Short movement for presses, windows and messages, which follows the system setting for less motion
- Mock API with 500 synthetic alerts, for Node and for static hosting
- Component library in Storybook, with design tokens, files for Figma and a clickable prototype
- A double click saves only once, closing a window returns the keyboard to where it was, and very long words in imported alerts stay on the screen
- Automated checks for contrast, accessibility, API rules, components and whole tasks
