import type { ColorName } from '../../../src/design/tokens';
import { scenarioLabels } from '../../../src/labels';
import { createBackButton, createChartBar, createCloseButton, createDropArea, createMenuOption, createPageNumber, createToast, EMPTY_SAMPLE, FILE_ICON, LATER_VARIANTS, pageList } from './components';
import { addVariant, finishPending, frame, icon, paint, hideNested, restyle, setNested, setTextColor, text, use } from './builder';

/**
 * The same layouts as in the code: below 64rem tables become cards, below 40rem is the phone layout.
 * Large monitors (1920 x 1080) show the desktop layout 1.2 times larger.
 * Laptops and monitors have the height of the page in a browser window, without the tabs, address bar and taskbar.
 */
const DEVICES = {
  desktop: { width: 1440, height: 740, suffix: '' },
  large: { width: 1600, height: 820, suffix: ', 1920', scale: 1.2 },
  tablet: { width: 768, height: 1024, suffix: ', tablet' },
  phone: { width: 375, height: 812, suffix: ', phone' },
};
type Device = keyof typeof DEVICES;
/** The device that screens are being built for. */
let device: Device = 'desktop';
const isDesktop = () => device === 'desktop' || device === 'large';
const isPhone = () => device === 'phone';
const deviceOf = (screenName: string) =>
  (Object.keys(DEVICES) as Device[]).find((key) => DEVICES[key].suffix && screenName.endsWith(DEVICES[key].suffix)) ?? 'desktop';
/** Buttons and menus that take the whole width on phones only. */
const phoneFill = () => (isPhone() ? 'fill' : undefined);
/** Side by side on a desktop, below each other on smaller screens. */
const rowOrColumn = () => (isDesktop() ? 'row' : 'column');

/** These open on top of the other screens. */
export const POPUPS = {
  shortcuts: 'Popup: Keyboard shortcuts',
  addOne: 'Popup: Add one alert to a case',
  addSelected: 'Popup: Add selected alerts to a case',
  closeOne: 'Popup: Close one alert',
  closeSelected: 'Popup: Close selected alerts',
  addOpened: 'Popup: Add opened alert to a case',
  closeOpened: 'Popup: Close opened alert',
  scenario: 'Popup: Choose a scenario',
};
export const isPopup = (name: string) => Object.values(POPUPS).some((popup) => name.startsWith(popup));
/** The layer inside a screen whose content scrolls. */
const SCROLLING = 'Scrolling part';
const END_SPACE = 'Space at the end';
const CLOSED_ALERT = '04 Alert closed';
/** Earlier versions drew these windows on screens of their own. The popups replace them. */
const OLD_SCREENS = ['04 Close alert', '13 Keyboard shortcuts'];

interface AlertRow {
  level: string;
  title: string;
  id: string;
  host: string;
  user: string;
  source: string;
  status: string;
  assignee: string;
  response: string;
  age: string;
}

const toRow = ([level, title, id, host, user, source, status, assignee, response, age]: string[]): AlertRow => ({
  level, title, id, host, user, source, status, assignee, response, age,
});

/** Examples from the sample data of the console. */
const QUEUE = [
  ['Critical', 'Mass file rename on WS-FIN-030', 'ALT-10460, in CASE-201', 'WS-FIN-030', 'l.costa', 'Endpoint', 'New', 'Unassigned', '4 h 51 min overdue', '5 h 6 min'],
  ['Critical', 'LSASS memory read on SRV-BACKUP01', 'ALT-10056', 'SRV-BACKUP01', 'svc-backup', 'Endpoint', 'In progress', 'Mei Tanaka', 'Taken', '2 d 15 h'],
  ['Critical', 'Mass file rename on WS-LEGAL-023', 'ALT-10418, in CASE-201', 'WS-LEGAL-023', 'f.haddad', 'Endpoint', 'In progress', 'Asha Menon', 'Taken', '12 h 31 min'],
  ['Critical', 'LSASS memory read on SRV-DC02', 'ALT-10442', 'SRV-DC02', 'svc-sql', 'Endpoint', 'In progress', 'Mei Tanaka', 'Taken', '7 h 3 min'],
  ['High', 'Password spray from 203.0.113.187', 'ALT-10467, in CASE-203', 'SRV-WEB01', 'adm.kapoor', 'Identity', 'New', 'Unassigned', '3 h 43 min overdue', '4 h 43 min'],
  ['High', 'Impossible travel for v.rao', 'ALT-10489', 'WS-HR-012', 'v.rao', 'Identity', 'New', 'Unassigned', '40 min overdue', '1 h 40 min'],
  ['High', 'Password spray from 203.0.113.120', 'ALT-10494, in CASE-203', 'SRV-DC01', 'svc-deploy', 'Identity', 'New', 'Unassigned', '6 min overdue', '1 h 6 min'],
  ['High', 'Impossible travel for v.rao', 'ALT-10500', 'WS-LEGAL-044', 'v.rao', 'Identity', 'New', 'Unassigned', 'Due in 53 min', '6 min'],
  ['High', 'Impossible travel for o.petrov', 'ALT-10214', 'WS-FIN-018', 'o.petrov', 'Identity', 'In progress', 'Rohan Das', 'Taken', '1 d 17 h'],
  ['High', 'Regular connections from WS-FIN-014 to secure-login68.test', 'ALT-10223', 'WS-FIN-014', 'v.rao', 'Network', 'In progress', 'Daniel Okafor', 'Taken', '1 d 16 h'],
].map(toRow);

/** The rest of the first page, for the queues whose rows scroll. */
const MORE_QUEUE = [
  ['High', 'Regular connections from WS-FIN-036 to invoice-verify79.test', 'ALT-10264', 'WS-FIN-036', 'b.fischer', 'Network', 'In progress', 'Rohan Das', 'Taken', '1 d 7 h'],
  ['High', 'Bucket corp-payroll-exports-prod is open to the internet', 'ALT-10273', 'SRV-SQL02', 'svc-backup', 'Cloud', 'In progress', 'Asha Menon', 'Taken', '1 d 6 h'],
  ['High', 'Impossible travel for i.mukherjee', 'ALT-10349', 'WS-LEGAL-028', 'i.mukherjee', 'Identity', 'In progress', 'Sofia Alvarez', 'Taken', '23 h 56 min'],
  ['High', 'Password spray from 198.51.100.242', 'ALT-10369', 'SRV-FILE01', 'svc-sql', 'Identity', 'In progress', 'Asha Menon', 'Taken', '21 h 57 min'],
  ['High', 'Password spray from 203.0.113.59', 'ALT-10381', 'SRV-WEB01', 'svc-deploy', 'Identity', 'In progress', 'Sofia Alvarez', 'Taken', '20 h 4 min'],
  ['High', 'Bucket corp-payroll-exports-staging is open to the internet', 'ALT-10410', 'SRV-WEB01', 'svc-deploy', 'Cloud', 'In progress', 'Daniel Okafor', 'Taken', '14 h 26 min'],
  ['High', 'Regular connections from WS-LEGAL-006 to secure-docs98.example', 'ALT-10426', 'WS-LEGAL-006', 'i.mukherjee', 'Network', 'In progress', 'Daniel Okafor', 'Taken', '10 h 2 min'],
  ['High', 'Regular connections from WS-ENG-023 to portal-cdn97.example', 'ALT-10427', 'WS-ENG-023', 'b.fischer', 'Network', 'In progress', 'Sofia Alvarez', 'Taken', '9 h 59 min'],
  ['High', 'Impossible travel for b.fischer', 'ALT-10429', 'WS-SALES-009', 'b.fischer', 'Identity', 'In progress', 'Asha Menon', 'Taken', '9 h 47 min'],
  ['High', 'Impossible travel for p.ghosh', 'ALT-10436', 'WS-SALES-042', 'p.ghosh', 'Identity', 'In progress', 'Rohan Das', 'Taken', '7 h 59 min'],
  ['High', 'Impossible travel for c.nguyen', 'ALT-10439', 'WS-ENG-008', 'c.nguyen', 'Identity', 'In progress', 'Asha Menon', 'Taken', '7 h 35 min'],
  ['High', 'Impossible travel for b.fischer', 'ALT-10456', 'WS-HR-021', 'b.fischer', 'Identity', 'In progress', 'Daniel Okafor', 'Taken', '5 h 38 min'],
  ['High', 'Impossible travel for o.petrov', 'ALT-10479', 'WS-ENG-001', 'o.petrov', 'Identity', 'In progress', 'Sofia Alvarez', 'Taken', '2 h 54 min'],
  ['High', 'Impossible travel for h.lindqvist', 'ALT-10480', 'WS-SALES-001', 'h.lindqvist', 'Identity', 'In progress', 'Daniel Okafor', 'Taken', '2 h 32 min'],
  ['Medium', 'New access key created for svc-backup', 'ALT-10086', 'SRV-WEB01', 'svc-backup', 'Cloud', 'New', 'Unassigned', '2 d 4 h overdue', '2 d 8 h'],
].map(toRow);

const CASE_ALERTS = [
  ['Medium', 'r.kapoor opened a suspected phishing link', 'ALT-10415', 'WS-OPS-037', 'r.kapoor', 'Email', 'In progress', 'Daniel Okafor', 'Taken', '13 h 6 min'],
  ['Medium', 'i.mukherjee opened a suspected phishing link', 'ALT-10423', 'WS-FIN-004', 'i.mukherjee', 'Email', 'Closed', 'Rohan Das', 'Done', '11 h 47 min'],
  ['Medium', 'c.nguyen opened a suspected phishing link', 'ALT-10440', 'WS-FIN-029', 'c.nguyen', 'Email', 'Closed', 'Asha Menon', 'Done', '7 h 29 min'],
  ['Medium', 'l.costa opened a suspected phishing link', 'ALT-10481', 'WS-LEGAL-033', 'l.costa', 'Email', 'Closed', 'Mei Tanaka', 'Done', '2 h 28 min'],
].map(toRow);

function responseColor(response: string): ColorName {
  if (response === 'Taken') return 'response-taken';
  if (response === 'Done') return 'response-done';
  return response.endsWith('overdue') ? 'response-overdue' : 'response-soon';
}

function alertRow(row: AlertRow, state: string) {
  const instance = use(
    isDesktop() ? 'Alert row' : 'Alert card',
    { ...(isDesktop() ? {} : { Size: isPhone() ? 'Phone' : 'Tablet' }), State: state, Title: row.title, ID: row.id, Host: row.host, User: row.user, Source: row.source, Assignee: row.assignee, Response: row.response, Age: row.age },
    { w: 'fill' },
  );
  setNested(instance, 'Severity badge', { Level: row.level });
  setNested(instance, 'Status', { Status: row.status });
  setTextColor(instance, 'Response', responseColor(row.response));
  if (row.assignee === 'Unassigned') setTextColor(instance, 'Assignee', 'text-secondary');
  return instance;
}

/** Phones have no keyboard, so buttons are taller there and do not show a key. */
const button = (label: string, type = 'Secondary', shortcut?: string, w?: 'fill') =>
  use(
    'Button',
    { Type: type, Label: label, ...(shortcut && !isPhone() ? { 'Shortcut key': shortcut } : { 'Show shortcut': false }) },
    { w, ...(isPhone() ? { h: 44 } : {}) },
  );

const backButton = () => use('Back button', { 'Show shortcut': !isPhone() }, isPhone() ? { h: 44 } : {});

const panel = (title: string, children: SceneNode[], options: { w?: 'fill' | number; h?: 'fill'; hasAction?: boolean } = {}) =>
  frame(
    `Panel: ${title}`,
    { dir: 'column', gap: '2', pad: '4', w: options.w ?? 'fill', h: options.h, fill: 'surface', stroke: 'border-subtle', radius: 'medium' },
    use('Panel header', { 'Panel title': title, 'Show action': options.hasAction ?? false }, { w: 'fill' }),
    ...children,
  );

const details = (rows: [string, string][], font = 'Text') =>
  rows.map(([label, value]) =>
    isPhone() && font === 'Code'
      ? frame(label, { dir: 'column', w: 'fill' }, text(label, 'Body', 'text-muted'), text(value, 'Code', 'text', { w: 'fill' }))
      : use('Detail row', { Font: font, Label: label, Value: value }, { w: 'fill' }),
  );

/** On phones the last and most important action gets its own line. */
function phoneOrRowActions(actions: SceneNode[]) {
  if (!isPhone()) return frame('Actions', { gap: '2', align: 'center' }, ...actions);
  return frame(
    'Actions',
    { dir: 'column', w: 'fill', gap: '2' },
    ...(actions.length > 1 ? [frame('Other actions', { w: 'fill', gap: '2' }, ...actions.slice(0, -1))] : []),
    ...actions.slice(-1),
  );
}

/** "Back" stands beside the title, and above it on phones. */
function pageHeader(title: string, context: SceneNode[], actions: SceneNode[] = [], back?: SceneNode) {
  const isStacked = isPhone() || (!isDesktop() && actions.length > 1);
  const start = frame(
    'Title and context',
    { dir: 'column', gap: '1', w: 'fill' },
    text(title, 'Title', 'text', { w: 'fill' }),
    ...(context.length > 0 ? [frame('Context', { gap: '3', align: 'center', ...(isPhone() ? { w: 'fill', wrap: true } : {}) }, ...context)] : []),
  );
  return frame(
    'Page header',
    isStacked ? { dir: 'column', w: 'fill', gap: '3' } : { w: 'fill', gap: '5', align: 'end' },
    back ? frame('Back and title', { dir: isPhone() ? 'column' : 'row', gap: '2', w: 'fill' }, back, start) : start,
    ...(actions.length > 0 ? [phoneOrRowActions(actions)] : []),
  );
}

const topBar = (current: string) =>
  isPhone()
    ? use('Top bar phone', {}, { w: 'fill' })
    : use(isDesktop() ? 'Top bar' : 'Top bar tablet', { Screen: current }, { w: 'fill' });

function screen(name: string, current: string, content: SceneNode[], banner?: string) {
  const node = frame(
    name + DEVICES[device].suffix,
    { dir: 'column', w: DEVICES[device].width, fill: 'canvas' },
    topBar(current),
    ...(banner ? [use('Banner', { Tone: 'Warning', Message: `Test scenario is on: ${banner}.` }, { w: 'fill' })] : []),
    frame('Content', { dir: 'column', w: 'fill', pad: isPhone() ? '4' : '5', gap: '4' }, ...content),
  );
  node.minHeight = DEVICES[device].height;
  node.clipsContent = true;
  return node;
}

const filters = () => (isPhone() ? phoneFilters() : allFilters());

/** The other filters open below the search when "Filters" is tapped. */
const phoneFilters = () =>
  frame(
    'Filters',
    { w: 'fill', gap: '3', align: 'end' },
    use('Text field', { State: 'Empty', Label: 'Search', Value: 'Title, host, user, IP or ID' }, { w: 'fill' }),
    use('Button', { Type: 'Secondary', Label: 'Filters', 'Show shortcut': false }),
  );

const allFilters = () =>
  frame(
    'Filters',
    { w: 'fill', gap: '3', align: 'end', wrap: !isDesktop() },
    use('Text field', { State: 'Empty', Label: 'Search', Value: 'Title, host, user, IP or ID' }),
    use('Filter group', { Filter: 'Severity' }),
    use('Filter group', { Filter: 'Status' }),
    use('Menu', { Label: 'Source', Value: 'All sources' }),
    use('Menu', { Label: 'Assignee', Value: 'Anyone' }),
    use('Menu', { Label: 'Sort by', Value: 'Priority' }),
  );

function makeLabelBold(checkbox: InstanceNode) {
  const label = checkbox.findOne((layer) => layer.type === 'TEXT');
  if (label?.type === 'TEXT') restyle(label, 'Body bold', 'text');
}

function queueHeader(selectedCount: number) {
  const value = selectedCount > 0 ? 'Partly on' : 'Off';
  if (!isDesktop()) {
    const checkbox = use('Checkbox', { Value: value, Label: 'Select all alerts on this page' });
    makeLabelBold(checkbox);
    return frame('Select all', { w: 'fill', pad: ['2', '3'], stroke: 'border-subtle', sides: ['bottom'], fill: 'raised' }, checkbox);
  }
  const header = use('Table header', { Checkbox: 'Yes' }, { w: 'fill' });
  setNested(header, 'Checkbox', { Value: value });
  return header;
}

/** Column names are only needed above a real table. */
const smallTableHeader = () => (isDesktop() ? [use('Table header', { Checkbox: 'No' }, { w: 'fill' })] : []);

/** A case has a status too, so its table says whose status it shows. */
function nameAlertStatus(header: SceneNode): boolean {
  const label = 'findOne' in header ? header.findOne((layer) => layer.type === 'TEXT' && layer.characters === 'Status') : null;
  if (label?.type !== 'TEXT') return false;
  label.characters = 'Alert status';
  return true;
}
const caseHint = () => text('Each alert keeps its own status. Changing the case status does not change it.', 'Body', 'text-secondary', { name: 'Hint', w: 'fill' });

const pageNumbers = () =>
  isPhone()
    ? frame(
        'Page numbers',
        { dir: 'column', w: 'fill', pad: '3', gap: '2' },
        text('1 to 25 of 500 alerts', 'Body', 'text-secondary'),
        pageList(true),
      )
    : use('Page numbers', {}, { w: 'fill' });

function queueActions(selectedCount: number) {
  const target = text(selectedCount > 0 ? `${selectedCount} selected` : 'Highlighted: ALT-10460', 'Body', 'text-secondary', isPhone() ? {} : { w: 192 });
  const w = phoneFill();
  const actions = [button('Assign to me', 'Secondary', 'A', w), button('Add to case', 'Secondary', 'E', w), button('Close', 'Secondary', 'C')];
  const clear = selectedCount > 0 ? [button('Clear selection', 'Quiet')] : [];
  const line = { w: 'fill', pad: ['2', '3'], gap: '2', stroke: 'border-subtle', sides: ['bottom' as const] } as const;
  return isPhone()
    ? frame(
        'Actions for alerts',
        { dir: 'column', w: DEVICES.phone.width, pad: ['2', '4'], gap: '2', fill: 'raised', stroke: 'border-control', sides: ['top'] },
        frame('Selection', { w: 'fill', align: 'center' }, frame('Count', { w: 'fill' }, target), ...clear),
        frame('Buttons', { w: 'fill', gap: '2' }, ...actions),
      )
    : frame('Actions for alerts', { ...line, sides: ['bottom'], align: 'center' }, target, ...actions, ...clear);
}

function queue(selectedCount: number) {
  return frame(
    'Queue',
    { dir: 'column', w: 'fill', fill: 'surface', stroke: 'border-subtle', radius: 'medium' },
    ...(isPhone() ? [] : [queueActions(selectedCount)]),
    queueHeader(selectedCount),
    ...QUEUE.map((row, index) => alertRow(row, index < selectedCount ? 'Selected' : index === 0 && !isPhone() ? 'Highlighted' : 'Default')),
    pageNumbers(),
  );
}

function queueScreen(name: string, selectedCount: number) {
  const node = screen(name, 'Alert queue', [pageHeader('Alert queue', [text('500 alerts in this view', 'Body', 'text-secondary')]), filters(), queue(selectedCount)]);
  if (isPhone() && selectedCount > 0) {
    // The actions stay at the bottom of the phone, so only the visible part of the page is shown.
    showOnlyFirstView(node);
    const actions = queueActions(selectedCount);
    placeOnTop(node, actions, DEVICES.phone.height - actions.height);
    actions.constraints = { horizontal: 'STRETCH', vertical: 'MAX' };
  }
  return node;
}

function showOnlyFirstView(node: FrameNode) {
  node.layoutSizingVertical = 'FIXED';
  node.resize(DEVICES[device].width, DEVICES[device].height);
}

function placeOnTop(node: FrameNode, layer: SceneNode & LayoutMixin, y: number) {
  node.appendChild(layer);
  layer.layoutPositioning = 'ABSOLUTE';
  layer.x = 0;
  layer.y = y;
}

function shade(height: number) {
  const layer = frame('Shade', { dir: 'column', w: DEVICES[device].width, h: height, align: 'center', justify: 'center' });
  layer.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
  return layer;
}

/** Phones only: the menu, open on top of the queue. */
function menuScreen(name: string) {
  const node = queueScreen(name, 0);
  showOnlyFirstView(node);
  placeOnTop(node, shade(DEVICES.phone.height), 0);
  placeOnTop(node, use('Phone menu'), 0);
  return node;
}

const evidence = (time: string, kind: string, title: string, fields: [string, string][]) =>
  frame(
    `Evidence: ${title}`,
    { dir: 'column', gap: '2', w: 'fill' },
    use('Timeline event', { Type: 'Evidence', Time: time, Kind: kind, Event: title }, { w: 'fill' }),
    frame('Fields', { w: 'fill' }, frame('Indent', { w: 100, h: 1 }), frame('Values', { dir: 'column', gap: '1', w: 'fill' }, ...details(fields, 'Code'))),
  );

const notesPanel = () => panel('Notes', [
  text('No notes yet.', 'Body', 'text-secondary'),
  use('Text area', isPhone() ? { 'Show hint': false } : {}, { w: 'fill' }),
  button('Save note'),
]);

const history = (...entries: [string, string][]) =>
  panel('History', entries.map(([action, who]) => frame(action, { dir: 'column', w: 'fill' }, text(action, 'Body', 'text', { w: 'fill' }), text(who, 'Small', 'text-muted', { w: 'fill' }))));

function columns(left: SceneNode[], right: SceneNode[]) {
  return frame(
    'Columns',
    { dir: rowOrColumn(), w: 'fill', gap: '4' },
    frame('Main column', { dir: 'column', gap: '4', w: 'fill' }, ...left),
    frame('Side column', { dir: 'column', gap: '4', w: isDesktop() ? 384 : 'fill' }, ...right),
  );
}

const steps = (...items: string[]) =>
  items.map((item, index) => frame(`Step ${index + 1}`, { w: 'fill', gap: '2' }, text(`${index + 1}.`, 'Body', 'text-muted'), text(item, 'Body', 'text', { w: 'fill' })));

function alertNavigation() {
  const w = phoneFill();
  const place = [frame('Back', { w: 'fill' }, backButton()), text('4 of 25 in this list', 'Body', 'text-secondary')];
  const neighbours = [button('Previous', 'Quiet', 'K', w), button('Next', 'Quiet', 'J', w)];
  const line = { w: 'fill', gap: '2', align: 'center' } as const;
  return isPhone()
    ? frame('Navigation', { dir: 'column', w: 'fill' }, frame('Place', line, ...place), frame('Neighbours', line, ...neighbours))
    : frame('Navigation', line, ...place, ...neighbours);
}

/** Closed: what an analyst sees right after closing the alert. */
function alertScreen(name: string, isClosed = false) {
  const node = screen(name, 'Alert queue', [
    alertNavigation(),
    pageHeader(
      'LSASS memory read on SRV-DC02',
      [use('Severity badge', { Level: 'Critical' }), use('Status', { Status: isClosed ? 'Closed' : 'In progress' }), text('ALT-10442', 'Body', 'text-secondary'), isClosed ? text('Outcome: False positive', 'Body', 'text-secondary') : text('Taken', 'Body', 'response-taken')],
      isClosed
        ? [button('Reopen', 'Secondary', undefined, phoneFill())]
        : [button('Assign to me', 'Secondary', 'A', phoneFill()), button('Add to case', 'Secondary', 'E', phoneFill()), button('Close alert', 'Primary', 'C', phoneFill())],
    ),
    columns(
      [
        panel('What happened', [
          text('A process outside the security tool allow list read the memory of lsass.exe on SRV-DC02. Attackers do this to steal passwords and tickets.', 'Body', 'text', { w: 'fill' }),
        ]),
        panel(
          'Evidence timeline',
          [
            frame(
              'Events',
              { dir: 'column', gap: '5', w: 'fill' },
              evidence('15:39:53', 'Sign-in', 'svc-sql signed in with administrator rights', [['Account', 'svc-sql'], ['Logon type', '10 (remote interactive)'], ['Source IP', '10.20.12.34']]),
              evidence('15:40:58', 'Process', 'rundll32.exe opened lsass.exe', [['Process', 'rundll32.exe'], ['PID', '5457'], ['Command line', 'rundll32.exe comsvcs.dll, MiniDump'], ['Access mask', '0x1FFFFF']]),
              evidence('15:41:16', 'File', 'Memory dump written to a temporary folder', [['Path', 'C:\\Windows\\Temp\\f4f53aec.dmp'], ['Size', '40 MB']]),
              use('Timeline event', { Type: 'Alert raised', Time: '15:41:28', Event: 'Alert raised by the rule "Credential dumping from LSASS"' }, { w: 'fill' }),
            ),
          ],
          { hasAction: true },
        ),
      ],
      [
        panel('Next steps', steps('Confirm whether the tool is part of approved testing.', 'Isolate the host if it is not.', 'Reset passwords for accounts that signed in to this host today.')),
        panel('Details', details([['Assignee', 'Mei Tanaka'], ['Case', 'None'], ['Host', 'SRV-DC02 (business critical)'], ['IP address', '10.10.1.11'], ['User', 'svc-sql'], ['Received', '22 Dec 2026, 15:41'], ['Source', 'Endpoint'], ['Rule', 'Credential dumping from LSASS'], ['MITRE ATT&CK', 'T1003.001 LSASS Memory']])),
        notesPanel(),
        history(['Assigned to Mei Tanaka', 'Mei Tanaka, 22 Dec 2026, 15:52'], ...(isClosed ? [['Closed as false positive', 'Asha Menon, 22 Dec 2026, 22:46'] as [string, string]] : [])),
      ],
    ),
  ]);
  if (!isClosed) return node;
  // The message stays at the bottom of the window, so only the visible part of the page is shown.
  showOnlyFirstView(node);
  const { width, height } = DEVICES[device];
  const toast = use('Toast', { Message: 'Closed ALT-10442 as false positive.' }, isPhone() ? { w: width - 32 } : {});
  if (isPhone()) hideNested(toast, 'Shortcut');
  placeOnTop(node, toast, height - toast.height - 16);
  toast.x = width - toast.width - 16;
  toast.constraints = { horizontal: 'MAX', vertical: 'MAX' };
  return node;
}

/** What the window for closing alerts contains. The same as in src/screens/CloseAlertsDialog.tsx. */
const closeContent = (subject: string) => [
  text(`Close ${subject}`, 'Heading'),
  frame(
    'Outcomes',
    { dir: 'column', gap: '2', w: 'fill' },
    text('Outcome', 'Small medium', 'text-secondary'),
    ...([
      ['No', 'True positive', 'The activity was malicious or broke policy.'],
      ['Yes', 'False positive', 'The rule was wrong. It counts towards rule tuning.'],
      ['No', 'Benign activity', 'The rule was right, but the activity was expected.'],
    ].map(([chosen, outcome, meaning], index) => {
      const option = use('Outcome', { Chosen: chosen, Outcome: outcome, Meaning: meaning }, { w: 'fill' });
      setNested(option, 'Key', { 'Key name': String(index + 1) });
      if (isPhone()) hideNested(option, 'Key');
      return option;
    })),
  ),
  use('Text area', { Label: 'Reason (optional)', Hint: isPhone() ? 'Saved as a note.' : 'Saved as a note. Press Ctrl+Enter to close from here.' }, { w: 'fill' }),
  frame('Buttons', { w: 'fill', gap: '2', justify: 'end' }, button('Cancel'), button(`Close ${subject}`, 'Primary')),
];

/** The same groups as in src/app/ShortcutsDialog.tsx. */
const SHORTCUTS: [title: string, keys: [key: string, action: string][]][] = [
  ['Everywhere', [['1', 'Go to the dashboard'], ['2', 'Go to the alert queue'], ['3', 'Go to cases'], ['4', 'Go to system'], ['?', 'Show this list']]],
  ['Alert queue', [['J', 'Next alert, also ↓'], ['K', 'Previous alert, also ↑'], ['Enter', 'Open the highlighted alert'], ['X', 'Select or clear the highlighted alert'], ['/', 'Search. Enter goes to the results, Enter again opens one']]],
  ['Queue and alert', [['A', 'Assign to me'], ['E', 'Add to a case'], ['C', 'Close'], ['U', 'Undo closing, while the message shows']]],
  ['Alert', [['J', 'Next alert from the queue'], ['K', 'Previous alert from the queue'], ['N', 'Write a note'], ['B', 'Go back, also from a case']]],
];

const closeWindow = () => {
  const size = isPhone() ? 44 : 32;
  const node = use('Close button', {}, { w: size, h: size });
  node.name = 'Close window';
  return node;
};

const shortcutRow = (key: string, action: string) =>
  frame(`Key ${key}`, { w: 'fill' }, frame('Key cell', { w: 56 }, use('Key', { 'Key name': key })), text(action, 'Body', 'text', { w: 'fill' }));

function shortcutsPopup() {
  const { width, suffix } = DEVICES[device];
  const pad = isPhone() ? '4' : '5';
  const group = ([title, keys]: (typeof SHORTCUTS)[number]) =>
    frame(
      `Group: ${title}`,
      { dir: 'column', gap: '2', pad: ['3', '4'], w: 'fill', h: isPhone() ? undefined : 'fill', stroke: 'border-subtle', radius: 'medium' },
      frame('Title', { w: 'fill', pad: ['1', 0], stroke: 'border-subtle', sides: ['bottom'] }, text(title, 'Body bold')),
      frame(
        'Keys',
        { dir: 'column', gap: '1', w: 'fill' },
        ...keys.map(([key, action]) => shortcutRow(key, action)),
      ),
    );
  const groups = SHORTCUTS.map(group);
  // On phones the list is longer than the screen, so it scrolls between the title and "Done".
  const list = frame(
    'Groups',
    { dir: 'column', gap: '3', w: 'fill', h: isPhone() ? 'fill' : undefined },
    ...(isPhone() ? groups : [frame('Groups 1', { gap: '3', w: 'fill' }, ...groups.slice(0, 2)), frame('Groups 2', { gap: '3', w: 'fill' }, ...groups.slice(2))]),
  );
  if (isPhone()) {
    list.clipsContent = true;
    list.overflowDirection = 'VERTICAL';
  }
  const popup = frame(
    POPUPS.shortcuts + suffix,
    { dir: 'column', w: Math.min(640, width - 32), h: isPhone() ? 620 : undefined, fill: 'raised', stroke: 'border-control', radius: 'medium' },
    frame(
      'Title bar',
      { w: 'fill', gap: '3', pad: ['3', pad], align: 'center', stroke: 'border-subtle', sides: ['bottom'] },
      frame(
        'Icon',
        { w: 40, h: 32, align: 'center', justify: 'center', stroke: 'border-control', radius: 'small' },
        icon('Keyboard', 24, 16, '<rect x="1" y="1" width="22" height="14" rx="2" fill="none" stroke="ink" stroke-width="1.5"/><path d="M5 5h1M9 5h1M14 5h1M18 5h1M5 8h1M9 8h1M14 8h1M18 8h1M7 11.5h10" fill="none" stroke="ink" stroke-width="1.5"/>', 'text'),
      ),
      text('Keyboard shortcuts', 'Heading', 'text', { w: 'fill' }),
      closeWindow(),
    ),
    frame(
      'Window content',
      { dir: 'column', gap: '4', pad, w: 'fill', h: isPhone() ? 'fill' : undefined },
      list,
      frame(
        'Footer',
        { w: 'fill', gap: '3', align: 'center', stroke: 'border-subtle', sides: ['top'], pad: ['3', 0] },
        frame('Setting', { w: 'fill' }, use('Checkbox', { Value: 'On', Label: 'Use single-key shortcuts' })),
        button('Done', 'Primary'),
      ),
    ),
  );
  popup.clipsContent = true;
  return popup;
}

/** The content sits in a frame of its own, so it can move to another popup frame as one piece. */
function popup(name: string, content: SceneNode[]) {
  const { width, suffix } = DEVICES[device];
  const node = frame(
    name + suffix,
    { dir: 'column', w: Math.min(512, width - 32), fill: 'raised', stroke: 'border-control', radius: 'medium' },
    frame('Window content', { dir: 'column', gap: '4', pad: isPhone() ? '4' : '5', w: 'fill' }, ...content),
  );
  node.clipsContent = true;
  return node;
}

/** The same as in src/screens/AddToCaseDialog.tsx. */
const caseContent = (subject: string, title = QUEUE[0].title) => [
  text(`Add ${subject} to a case`, 'Heading'),
  use('Menu', { Label: 'Case', Value: 'Open a new case' }, { w: 'fill' }),
  use('Text field', { State: 'Filled', Label: 'Case title', Value: title }, { w: 'fill' }),
  frame('Buttons', { w: 'fill', gap: '2', justify: 'end' }, button('Cancel', 'Secondary', undefined, phoneFill()), button('Open case', 'Primary', undefined, phoneFill())),
];

const POPUP_BUILDERS: Record<string, () => FrameNode> = {
  [POPUPS.shortcuts]: shortcutsPopup,
  [POPUPS.addOne]: () => popup(POPUPS.addOne, caseContent('ALT-10460')),
  [POPUPS.addSelected]: () => popup(POPUPS.addSelected, caseContent('3 alerts')),
  [POPUPS.closeOne]: () => popup(POPUPS.closeOne, closeContent('ALT-10460')),
  [POPUPS.closeSelected]: () => popup(POPUPS.closeSelected, closeContent('3 alerts')),
  [POPUPS.addOpened]: () => popup(POPUPS.addOpened, caseContent('ALT-10442', 'LSASS memory read on SRV-DC02')),
  [POPUPS.closeOpened]: () => popup(POPUPS.closeOpened, closeContent('ALT-10442')),
  [POPUPS.scenario]: () =>
    popup(POPUPS.scenario, [
      text('Scenario', 'Heading'),
      frame('Options', { dir: 'column', gap: '2', w: 'fill' }, ...Object.values(scenarioLabels).map((label) => use('Menu option', { Option: label }, { w: 'fill' }))),
    ]),
};

type Cell = string | SceneNode;

const columnName = (label: string) => text(label, 'Body bold', 'text', { w: 'fill' });

/** A simple table for lists that are not alerts. The first column takes the free space. */
function table(headings: string[], rows: Cell[][], widths: (number | 'fill')[]) {
  const line = (name: string, cells: SceneNode[], fill?: ColorName) =>
    frame(name, { w: 'fill', pad: ['2', 0], align: 'center', stroke: 'border-subtle', sides: ['bottom'], fill }, ...cells.map((cell, index) => frame('Cell', { w: widths[index], pad: [0, '3'] }, cell)));
  return frame(
    'Table',
    { dir: 'column', w: 'fill' },
    line('Column names', headings.map(columnName), 'raised'),
    ...rows.map((cells, index) => line(`Row ${index + 1}`, cells.map((cell) => (typeof cell === 'string' ? text(cell, 'Body', 'text', { w: 'fill' }) : cell)))),
  );
}

const chartBar = (width: number, height: number) => {
  const node = use('Chart bar', {}, { w: width, h: height });
  node.name = 'Bar';
  return node;
};

const link = (label: string) => text(label, 'Body', 'accent', { underline: true });

/** Narrow bars, and a label for every second hour. */
function phoneBarChart(hours: [string, number][]) {
  return frame(
    'Bar chart',
    { dir: 'column', w: 'fill', gap: '1' },
    frame(
      'Bars',
      { w: 'fill', gap: '1', align: 'end' },
      ...hours.map(([hour, count]) =>
        frame(hour, { dir: 'column', gap: '1', w: 'fill', align: 'center' }, text(String(count), 'Caption', 'text-secondary'), chartBar(16, count * 12)),
      ),
    ),
    frame('Hours', { w: 'fill' }, ...hours.filter((_, index) => index % 2 === 0).map(([hour]) => text(hour, 'Caption', 'text-muted', { w: 'fill' }))),
  );
}

function barChart() {
  const hours: [string, number][] = [['11:00', 1], ['12:00', 5], ['13:00', 2], ['14:00', 6], ['15:00', 9], ['16:00', 9], ['17:00', 11], ['18:00', 8], ['19:00', 5], ['20:00', 7], ['21:00', 11], ['22:00', 3]];
  if (isPhone()) return phoneBarChart(hours);
  return frame(
    'Bar chart',
    { w: 'fill', gap: '2', align: 'end' },
    ...hours.map(([hour, count]) =>
      frame(
        hour,
        { dir: 'column', gap: '1', w: 'fill', align: 'center' },
        text(String(count), 'Caption', 'text-secondary'),
        chartBar(32, count * 12),
        text(hour, 'Caption', 'text-muted'),
      ),
    ),
  );
}

function dashboardScreen(name: string) {
  const tile = (needsAction: boolean, label: string, value: string, detail?: string) => {
    const node = use('Number tile', { 'Needs action': needsAction ? 'Yes' : 'No', Label: label, Number: value, ...(detail ? { Detail: detail } : { 'Show detail': false }) }, { w: 'fill', h: isPhone() ? 136 : 112 });
    if (detail === 'See the queue') setTextColor(node, 'Detail', 'accent', { underline: true });
    return node;
  };
  const tiles = [
    tile(true, 'Overdue', '28', 'Not taken within the response target'),
    tile(false, 'Open', '120', 'See the queue'),
    tile(false, 'Received this shift', '3'),
    tile(false, 'Closed this shift', '7'),
    tile(false, 'Typical time to take an alert', '47 min', 'Median for this shift'),
  ];
  const tileRows = { desktop: [5], large: [5], tablet: [2, 3], phone: [1, 2, 2] }[device];
  const side = isDesktop() ? 544 : 'fill';
  const severities = [['Critical', '4'], ['High', '20'], ['Medium', '45'], ['Low', '32'], ['Info', '19']];
  return screen(name, 'Dashboard', [
    pageHeader('Shift dashboard', [text('Night shift, 22:00 to 06:00', 'Body', 'text-secondary')], [button('Copy handover', 'Secondary', undefined, phoneFill())]),
    frame(
      'Numbers',
      { dir: 'column', w: 'fill', gap: '4' },
      ...tileRows.map((size, index) => {
        const start = tileRows.slice(0, index).reduce((sum, count) => sum + count, 0);
        return frame(`Numbers ${index + 1}`, { w: 'fill', gap: '4' }, ...tiles.slice(start, start + size));
      }),
    ),
    panel('Take these first', [
      frame(
        'Alerts',
        { dir: 'column', w: 'fill' },
        ...smallTableHeader(),
        ...QUEUE.filter((row) => row.status === 'New').map((row) => alertRow(row, 'No checkbox')),
      ),
    ]),
    frame(
      'Charts',
      { dir: rowOrColumn(), w: 'fill', gap: '4' },
      panel('Alerts received per hour', [barChart()]),
      panel('Open by severity', [table(['Severity', 'Open'], severities.map(([level, count]) => [use('Severity badge', { Level: level }), link(count)]), ['fill', 120])], { w: side }),
    ),
    frame(
      'Lists',
      { dir: rowOrColumn(), w: 'fill', gap: '4' },
      panel('Rules to tune', [
        table(['Rule', 'False positives'], [['Repeated failed sign-ins', '82% (72 of 88)'], ['Encoded PowerShell command', '77% (36 of 47)'], ['Internal port scan', '68% (26 of 38)']].map(([rule, share]) => [text(rule, 'Body medium', 'text', { w: 'fill' }), share]), ['fill', isPhone() ? 136 : 200]),
      ]),
      panel('Workload', [
        table(['Analyst', 'Open', 'Closed this shift'], [['Asha Menon', '15', '2'], ['Daniel Okafor', '18', '2'], ['Mei Tanaka', '12', '1']].map(([analyst, open, closed]) => [link(analyst), open, closed]), ['fill', isPhone() ? 72 : 100, isPhone() ? 112 : 160]),
      ], { w: side }),
    ),
  ]);
}

/** A case on tablets and phones. */
function caseCard([level, title, id, status, alerts, owner, opened]: string[]) {
  const fact = (label: string, value: string) => frame(label, { dir: 'column', w: 'fill' }, text(label, 'Small', 'text-muted'), text(value, 'Body', 'text', { w: 'fill' }));
  const facts = [fact('Alerts', alerts), fact('Owner', owner), fact('Opened', opened)];
  return frame(
    `Case: ${id}`,
    { dir: 'column', w: 'fill', pad: '3', gap: '2', stroke: 'border-subtle', sides: ['bottom'] },
    frame('Top line', { w: 'fill', align: 'center' }, frame('Severity', { w: 'fill' }, use('Severity badge', { Level: level })), use('Status', { Status: status })),
    frame('Case', { dir: 'column', w: 'fill' }, text(title, 'Body medium', 'text', { w: 'fill' }), text(id, 'Small', 'text-secondary')),
    ...(isPhone() ? [frame('Facts 1', { w: 'fill', gap: '3' }, ...facts.slice(0, 2)), facts[2]] : [frame('Facts', { w: 'fill', gap: '3' }, ...facts)]),
  );
}

function casesScreen(name: string) {
  const cases = [
    ['Medium', 'Phishing campaign using new domains', 'CASE-202', 'Open', '4', 'Rohan Das', '22 Dec 2026, 22:22'],
    ['High', 'Password spray on the sign-in portal', 'CASE-203', 'Contained', '4', 'Sofia Alvarez', '22 Dec 2026, 22:22'],
    ['Critical', 'Suspected ransomware on user workstations', 'CASE-201', 'Open', '3', 'Mei Tanaka', '22 Dec 2026, 17:40'],
    ['High', 'Public storage bucket review', 'CASE-204', 'Closed', '3', 'Mei Tanaka', '22 Dec 2026, 16:11'],
  ];
  return screen(name, 'Cases', [
    pageHeader('Cases', [text('3 cases not closed', 'Body', 'text-secondary')]),
    frame(
      'Cases',
      { dir: 'column', w: 'fill', fill: 'surface', stroke: 'border-subtle', radius: 'medium' },
      ...(isDesktop() ? [table(
        ['Severity', 'Case', 'Status', 'Alerts', 'Owner', 'Opened'],
        cases.map(([level, title, id, status, alerts, owner, opened]) => [
          use('Severity badge', { Level: level }),
          frame('Case', { dir: 'column' }, text(title, 'Body medium'), text(id, 'Small', 'text-secondary')),
          use('Status', { Status: status }),
          alerts,
          owner,
          opened,
        ]),
        [120, 'fill', 160, 100, 180, 200],
      )] : cases.map(caseCard)),
    ),
  ]);
}

const caseHeader = () =>
  pageHeader(
    'Phishing campaign using new domains',
    [use('Severity badge', { Level: 'Medium' }), use('Status', { Status: 'Open' }), text('CASE-202', 'Body', 'text-secondary')],
    [use('Menu', { Label: 'Case status', Value: 'Open' }, { w: phoneFill() })],
    backButton(),
  );

function caseScreen(name: string) {
  const task = (label: string, isDone: boolean) => use('Checkbox', { Value: isDone ? 'On' : 'Off', Label: label });
  const tableHeader = smallTableHeader();
  tableHeader.forEach(nameAlertStatus);
  return screen(name, 'Cases', [
    caseHeader(),
    panel(`Alerts in this case (${CASE_ALERTS.length})`, [
      caseHint(),
      frame('Alerts', { dir: 'column', w: 'fill' }, ...tableHeader, ...CASE_ALERTS.map((row) => alertRow(row, 'No checkbox'))),
    ]),
    columns(
      [panel('Summary', [text('Messages about invoices and shared documents point to domains registered this week.', 'Body', 'text', { w: 'fill' })]), notesPanel()],
      [
        panel('Tasks', [task('Confirm the scope: affected hosts and users', true), task('Contain the affected accounts and hosts', false), task('Record the cause and the outcome', false)]),
        panel('Details', details([['Owner', 'Rohan Das'], ['Opened', '22 Dec 2026, 22:22'], ['Closed', 'Not closed'], ['Hosts', 'WS-FIN-004, WS-FIN-029, WS-LEGAL-033, WS-OPS-037'], ['Users', 'c.nguyen, i.mukherjee, l.costa, r.kapoor']])),
        history(['Opened the case', 'Rohan Das, 22 Dec 2026, 22:22']),
      ],
    ),
  ]);
}

const dropArea = () =>
  isPhone()
    ? frame(
        'Drop area',
        { w: 'fill', gap: '3', pad: '3', align: 'center', justify: 'center', stroke: 'border-control', dashed: true, radius: 'medium' },
        icon('File', 28, 32, FILE_ICON, 'text-secondary'),
        text('Choose a JSON file', 'Body', 'accent', { underline: true }),
      )
    : use('Drop area', {}, { w: 'fill', h: isDesktop() ? 'fill' : undefined });

function systemScreen(name: string) {
  const paragraph = (value: string) => text(value, 'Body', 'text', { w: 'fill' });
  // The shorter panel of each row stretches to the height of the one beside it.
  const h = isDesktop() ? 'fill' : undefined;
  return screen(name, 'System', [
    pageHeader('System', []),
    frame(
      'Row 1',
      { dir: rowOrColumn(), w: 'fill', gap: '4' },
      panel('Alert service', details([['State', 'Running'], ['Version', '1.0.0'], ['Runs in', 'Local server'], ['Started', '22 Dec 2026, 22:46'], ['Alerts stored', '500'], ['Cases stored', '4']])),
      panel('Import alerts', [paragraph('Add alerts from a JSON file. Each alert needs a title, severity, source, host and createdAt time. The file examples/new-alerts.json shows the format.'), dropArea()], { h }),
    ),
    frame(
      'Row 2',
      { dir: rowOrColumn(), w: 'fill', gap: '4' },
      panel('Test scenarios', [paragraph('Make the alert service behave differently to see the loading, empty and error states of every screen.'), use('Menu', { Label: 'Scenario', Value: 'Normal' })]),
      panel('Sample data', [paragraph('Go back to the original 500 alerts. The newest alert will be two minutes old.'), ...(h ? [frame('Space', { w: 'fill', h })] : []), button('Reset sample data')], { h }),
    ),
  ]);
}

function stateScreen(name: string, banner: string, content: SceneNode[]) {
  return screen(name, 'Alert queue', [pageHeader('Alert queue', []), filters(), ...content], banner);
}

const closedAlertScreen = () => alertScreen(CLOSED_ALERT, true);

function createDeviceScreens(): FrameNode[] {
  return [
    queueScreen('01 Alert queue', 0),
    queueScreen('02 Alert queue, three selected', 3),
    alertScreen('03 Alert detail'),
    closedAlertScreen(),
    dashboardScreen('05 Shift dashboard'),
    casesScreen('06 Cases'),
    caseScreen('07 Case detail'),
    systemScreen('08 System'),
    stateScreen('09 Loading', 'Slow (loading states)', [
      frame('Loading lines', { dir: 'column', gap: '3', w: 'fill' }, ...Array.from({ length: 12 }, () => use('Loading line', {}, { w: 'fill' }))),
    ]),
    stateScreen('10 Empty', 'No data (empty states)', [
      use('State message', { Type: 'Empty', Title: 'The queue is clear', Explanation: 'There are no open alerts. New ones appear here within 30 seconds of arriving.', 'Show action': false }, { w: isDesktop() ? 640 : 'fill' }),
    ]),
    stateScreen('11 Error', 'Failing (error states)', [
      use('State message', { Type: 'Error', Title: 'The alert queue could not be loaded', Explanation: 'The alert service is not responding (test scenario).' }, { w: isDesktop() ? 640 : 'fill' }),
    ]),
    ...(isPhone() ? [menuScreen('12 Menu')] : []),
    ...popupsFor(device).map(([, build]) => build()),
  ];
}

async function applyScale(name: Device, screens: (FrameNode | InstanceNode | TextNode)[]) {
  const { scale } = { scale: 1, ...DEVICES[name] };
  if (scale !== 1) {
    // Text styles set the size of a text, so they have to be in place before it is scaled.
    await finishPending();
    for (const node of screens) {
      node.rescale(scale);
      // Only screens have a smallest height.
      if (node.type === 'FRAME' && node.minHeight !== null) node.minHeight = DEVICES[name].height * scale;
    }
  }
  return scale;
}

/**
 * Gives a screen the height of its device. Longer content scrolls inside it, as in a browser. Some parts stay
 * in place, as in the code: the top bar on phones, the actions for selected alerts on phones, and messages.
 */
function scrollInside(node: FrameNode, name: Device): boolean {
  const { height, scale } = { scale: 1, ...DEVICES[name] };
  // The open menu covers the page, so nothing scrolls behind it.
  if (node.overflowDirection === 'VERTICAL' || node.findOne((layer) => layer.name === SCROLLING) || node.children.some((layer) => layer.name === 'Phone menu')) return false;
  const inPlace = node.children.filter((layer) => 'layoutPositioning' in layer && layer.layoutPositioning === 'ABSOLUTE');
  const actions = inPlace.find((layer) => layer.name === 'Actions for alerts');
  const content = node.children.find((layer) => layer.name === 'Content');
  // Room below the page numbers, so the actions do not cover them at the end of the page.
  if (actions && content?.type === 'FRAME') content.paddingBottom += actions.height;
  const bar = node.children.find((layer) => layer.name === 'Top bar phone');
  if (bar?.type === 'INSTANCE') {
    const barHeight = bar.height;
    // Figma only keeps layers in place that are outside the auto layout and above the others.
    node.appendChild(bar);
    bar.layoutPositioning = 'ABSOLUTE';
    bar.x = 0;
    bar.y = 0;
    bar.resize(node.width, barHeight);
    bar.constraints = { horizontal: 'STRETCH', vertical: 'MIN' };
    node.paddingTop = barHeight;
    inPlace.push(bar);
  }
  node.layoutSizingVertical = 'FIXED';
  node.resize(node.width, height * scale);
  node.clipsContent = true;
  node.overflowDirection = 'VERTICAL';
  node.numberOfFixedChildren = inPlace.length;
  return true;
}

/**
 * On tablets and larger, only the last part of the queue and the dashboard scrolls, as in the code: the rows,
 * or everything below the numbers. Page numbers, filters and column names stay in place.
 */
async function scrollLastPart(node: FrameNode, name: Device): Promise<boolean> {
  const isQueue = /^0[12] /.test(node.name);
  if (name === 'phone' || !(isQueue || node.name.startsWith('05 ')) || node.findOne((layer) => layer.name === SCROLLING)) return false;
  const content = node.children.find((layer) => layer.name === 'Content');
  const parent = isQueue && content?.type === 'FRAME' ? content.children.find((layer) => layer.name === 'Queue') : content;
  if (content?.type !== 'FRAME' || parent?.type !== 'FRAME') return false;
  const isAbove = (layer: SceneNode) => (isQueue ? !/^Alert (row|card)$/.test(layer.name) : /^(Page header|Numbers)$/.test(layer.name));
  const moving = parent.children.filter((layer) => !isAbove(layer));
  if (moving.length === 0) return false;

  device = name;
  const more = isQueue ? MORE_QUEUE.map((row) => alertRow(row, 'Default')) : [];
  const list = frame(SCROLLING, { dir: 'column', gap: isQueue ? 0 : '4' });
  await applyScale(name, [list, ...more]);
  device = 'desktop';
  parent.insertChild(parent.children.indexOf(moving[0]), list);
  list.layoutSizingHorizontal = 'FILL';
  for (const layer of [...moving, ...more]) {
    list.appendChild(layer);
    if ('layoutSizingHorizontal' in layer) layer.layoutSizingHorizontal = 'FILL';
  }
  // Each part fills the height that is left in the one around it.
  for (const layer of new Set([content, parent, list])) layer.layoutSizingVertical = 'FILL';
  list.clipsContent = true;
  list.overflowDirection = 'VERTICAL';
  node.overflowDirection = 'NONE';
  return true;
}

/** Puts the message of the empty and the error screen in the middle of the space below the filters. */
async function centreMessage(node: FrameNode, name: Device): Promise<boolean> {
  const content = node.children.find((layer) => layer.name === 'Content');
  const message = content?.type === 'FRAME' ? content.children.find((layer) => layer.name === 'State message') : undefined;
  if (content?.type !== 'FRAME' || message?.type !== 'INSTANCE') return false;
  const middle = frame('Middle', { dir: 'column', align: 'center', justify: 'center' });
  content.insertChild(content.children.indexOf(message), middle);
  middle.layoutSizingHorizontal = 'FILL';
  middle.appendChild(message);
  if (name === 'phone') message.layoutSizingHorizontal = 'FILL';
  else {
    const { scale } = { scale: 1, ...DEVICES[name] };
    message.layoutSizingHorizontal = 'FIXED';
    message.resize(640 * scale, message.height);
    message.layoutSizingVertical = 'HUG';
  }
  content.layoutSizingVertical = 'FILL';
  middle.layoutSizingVertical = 'FILL';
  return true;
}

/** Lets the panels below the first table show at the lower edge, because Figma has no scroll bar that says there is more. The space below the last panel is a layer, because Figma leaves out padding at the end of a scrolling part. */
function showNextPanels(node: FrameNode, name: Device): boolean {
  if (!node.name.startsWith('05 ') || (name !== 'desktop' && name !== 'large')) return false;
  const { scale } = { scale: 1, ...DEVICES[name] };
  const content = node.children.find((layer) => layer.name === 'Content');
  const list = content?.type === 'FRAME' ? content.children.find((layer) => layer.name === SCROLLING) : undefined;
  if (content?.type !== 'FRAME' || list?.type !== 'FRAME' || list.children.some((layer) => layer.name === END_SPACE)) return false;
  list.paddingBottom = 0;
  // Together with the gap above it, this is the same space as at the sides.
  const space = frame(END_SPACE, { h: 8 });
  list.appendChild(space);
  space.layoutSizingHorizontal = 'FILL';
  space.resize(space.width, 24 * scale - list.itemSpacing);
  content.setBoundVariable('paddingBottom', null);
  content.paddingBottom = 0;
  for (const tile of content.findAll((layer) => layer.name === 'Number tile')) {
    if (tile.type === 'INSTANCE') tile.resize(tile.width, 104 * scale);
  }
  return true;
}

/** Gives the screens of an earlier version the height above. Messages keep their distance from the lower edge. */
function fitHeight(node: FrameNode, name: Device): boolean {
  const { height, scale } = { scale: 1, ...DEVICES[name] };
  if (Math.abs(height * scale - node.height) < 1) return false;
  node.minHeight = height * scale;
  node.resize(node.width, height * scale);
  for (const layer of node.children) if (layer.name === 'Toast') layer.y = (height - 16) * scale - layer.height;
  return true;
}

/** Gives the screens of an earlier version the right height, scrolling and space. */
export async function fixScrolling(page: PageNode): Promise<{ scrolling: number; centred: number; resized: number; spaced: number }> {
  let count = 0;
  let centred = 0;
  let resized = 0;
  let spaced = 0;
  for (const node of page.children) {
    if (node.type !== 'FRAME' || !/^\d\d /.test(node.name)) continue;
    const name = deviceOf(node.name);
    const hasNewHeight = scrollInside(node, name);
    if (fitHeight(node, name)) resized += 1;
    const hasScrollingPart = await scrollLastPart(node, name);
    if (await centreMessage(node, name)) centred += 1;
    if (showNextPanels(node, name)) spaced += 1;
    if (hasScrollingPart || hasNewHeight) count += 1;
  }
  return { scrolling: count, centred, resized, spaced };
}

/** Adds the components and variants that a file built by an earlier version does not have. */
export function updateComponents(page: PageNode): number {
  const all = page.children.find((node): node is FrameNode => node.type === 'FRAME' && node.name === 'Components');
  if (!all) throw new Error('The frame "Components" was renamed or deleted.');
  const find = (name: string) => all.children.find((node): node is FrameNode => node.type === 'FRAME' && node.name === name);
  const setIn = (name: string) => find(name)?.children.find((node): node is ComponentSetNode => node.type === 'COMPONENT_SET');
  let count = 0;
  /** Puts a component where the old one was, or after another one. */
  const add = (create: () => ComponentNode | ComponentSetNode, old?: SceneNode, after?: SceneNode) => {
    const node = create();
    const beside = old ?? after;
    all.insertChild(beside ? all.children.indexOf(beside) + 1 : all.children.length, section(node.name, node.description, node));
    old?.remove();
    count += 1;
  };
  if (!setIn('Back button')) add(createBackButton, find('Back button'), find('Button'));
  if (!setIn('Toast')?.findOne((layer) => layer.name === 'Undo')) add(createToast, find('Toast'));
  for (const [name, create] of Object.entries({ 'Close button': createCloseButton, 'Chart bar': createChartBar, 'Drop area': createDropArea, 'Menu option': createMenuOption })) {
    if (!find(name)) add(create);
  }
  if (!setIn('Page number')) add(createPageNumber, undefined, find('Filter option'));
  // The queue had buttons for the previous and the next page before.
  const pageNumbers = find('Page numbers')?.children.find((node): node is ComponentNode => node.type === 'COMPONENT');
  if (pageNumbers && !pageNumbers.children.some((layer) => layer.name === 'Pages')) {
    for (const old of pageNumbers.children.filter((layer) => layer.type === 'INSTANCE')) old.remove();
    pageNumbers.appendChild(pageList());
    count += 1;
  }
  // The sample message had a text and a button that the console no longer shows.
  const message = setIn('State message');
  for (const [id, { defaultValue }] of Object.entries(message?.componentPropertyDefinitions ?? {})) {
    const sample = EMPTY_SAMPLE[id.split('#')[0] as keyof typeof EMPTY_SAMPLE];
    if (message && sample && (defaultValue === 'No alerts match these filters' || defaultValue === 'Remove a filter or search for something else.')) {
      message.editComponentProperty(id, { defaultValue: sample });
      count += 1;
    }
  }
  for (const layer of message?.findAll((node) => node.type === 'INSTANCE' && node.name === 'Button') ?? []) {
    const instance = layer as InstanceNode;
    const [id] = Object.entries(instance.componentProperties).find(([, { value }]) => value === 'Clear filters') ?? [];
    if (id) instance.setProperties({ [id]: 'Go to the alert queue' });
  }
  // Messages were on the left before.
  for (const variant of setIn('State message')?.children ?? []) {
    if (variant.type !== 'COMPONENT' || variant.counterAxisAlignItems === 'CENTER') continue;
    variant.counterAxisAlignItems = 'CENTER';
    for (const layer of variant.children) if (layer.type === 'TEXT') layer.textAlignHorizontal = 'CENTER';
  }
  for (const [name, variants] of Object.entries(LATER_VARIANTS)) {
    const set = setIn(name);
    if (!set) throw new Error(`The component "${name}" was renamed or deleted.`);
    for (const [variant, create] of Object.entries(variants)) {
      if (set.children.some((child) => child.name === variant)) continue;
      addVariant(set, create());
      count += 1;
    }
  }
  return count;
}

/** Replaces plain layers of an earlier version with the components that change while the mouse is over them. */
export async function useHoverComponents(page: PageNode): Promise<number> {
  let count = 0;
  const replace = async (old: SceneNode, next: InstanceNode) => {
    const { parent } = old;
    if (!parent || !('insertChild' in parent) || !('layoutSizingHorizontal' in old)) return;
    const { layoutSizingHorizontal, layoutSizingVertical } = old;
    await applyScale(device, [next]);
    parent.insertChild(parent.children.indexOf(old), next);
    if (layoutSizingHorizontal === 'FILL') next.layoutSizingHorizontal = 'FILL';
    if (layoutSizingVertical === 'FILL') next.layoutSizingVertical = 'FILL';
    old.remove();
    count += 1;
  };
  for (const name of Object.keys(DEVICES) as Device[]) {
    device = name;
    const { scale } = { scale: 1, ...DEVICES[name] };
    const layers = (screenName: string, layerName: string) => {
      const node = page.children.find((child) => child.name === screenName + DEVICES[name].suffix);
      return node?.type === 'FRAME' ? node.findAll((layer) => layer.name === layerName) : [];
    };
    for (const screenName of ['03 Alert detail', CLOSED_ALERT, '07 Case detail']) {
      for (const layer of layers(screenName, 'Back button')) {
        const main = layer.type === 'INSTANCE' ? await layer.getMainComponentAsync() : null;
        if (main?.parent?.type !== 'COMPONENT_SET') await replace(layer, backButton());
      }
    }
    const plain = (screenName: string, layerName: string) => layers(screenName, layerName).filter((layer) => layer.type === 'FRAME');
    for (const layer of plain(POPUPS.shortcuts, 'Close window')) await replace(layer, closeWindow());
    for (const layer of plain('05 Shift dashboard', 'Bar chart').flatMap((chart) => (chart as FrameNode).findAll((bar) => bar.type === 'FRAME' && bar.name === 'Bar'))) {
      await replace(layer, chartBar(layer.width / scale, layer.height / scale));
    }
    if (!isPhone()) for (const layer of plain('08 System', 'Drop area')) await replace(layer, dropArea() as InstanceNode);
  }
  device = 'desktop';
  return count;
}

/** Phones have page numbers of their own, as wide as the screen. They were two buttons before. */
export function updatePhonePages(page: PageNode): number {
  let count = 0;
  for (const node of page.children) {
    if (node.type !== 'FRAME' || deviceOf(node.name) !== 'phone') continue;
    for (const old of node.findAll((layer) => layer.name === 'Buttons' && layer.parent?.name === 'Page numbers')) {
      const parent = old.parent as FrameNode;
      const pages = pageList(true);
      parent.insertChild(parent.children.indexOf(old), pages);
      pages.layoutSizingHorizontal = 'FILL';
      old.remove();
      count += 1;
    }
  }
  return count;
}

/** The row that selects all alerts is the table heading of tablets and phones, so it looks like one. */
export function updateSmallHeadings(page: PageNode): number {
  let count = 0;
  for (const node of page.children) {
    if (node.type !== 'FRAME') continue;
    for (const heading of node.findAll((layer) => layer.name === 'Select all')) {
      if (heading.type !== 'FRAME' || !Array.isArray(heading.fills) || heading.fills.length > 0) continue;
      heading.fills = [paint('raised')];
      for (const checkbox of heading.children) if (checkbox.type === 'INSTANCE') makeLabelBold(checkbox);
      count += 1;
    }
    // The names of rules are links now, with the same weight as other links in tables.
    const rules = node.findOne((layer) => layer.name === 'Panel: Rules to tune');
    const rows = rules?.type === 'FRAME' ? rules.findAll((layer) => /^Row \d+$/.test(layer.name)) : [];
    for (const row of rows) {
      const name = row.type === 'FRAME' ? row.findOne((layer) => layer.type === 'TEXT') : null;
      if (name?.type !== 'TEXT' || name.fontName === figma.mixed || name.fontName.style !== 'Regular') continue;
      // A text style would undo the larger size on large monitors, so only the weight changes there.
      if (deviceOf(node.name) === 'large') name.fontName = { family: name.fontName.family, style: 'Medium' };
      else restyle(name, 'Body medium', 'text');
      count += 1;
    }
  }
  return count;
}

/** Column names were small and grey before. The rows of alerts share a component, other tables have their own. */
export async function updateTableHeaders(components: PageNode, page: PageNode): Promise<number> {
  let count = 0;
  const set = components.findOne((node) => node.type === 'COMPONENT_SET' && node.name === 'Table header');
  for (const variant of set?.type === 'COMPONENT_SET' ? set.children : []) {
    if (variant.type !== 'COMPONENT' || !Array.isArray(variant.fills) || variant.fills.length > 0) continue;
    variant.fills = [paint('raised')];
    for (const cell of variant.children) {
      if (cell.type === 'FRAME') for (const label of cell.children) if (label.type === 'TEXT') restyle(label, 'Body bold', 'text');
    }
    count += 1;
  }
  for (const name of Object.keys(DEVICES) as Device[]) {
    const nodes = page.children.filter((node): node is FrameNode => node.type === 'FRAME' && deviceOf(node.name) === name);
    const headers = nodes.flatMap((node) => node.findAll((layer) => layer.name === 'Header' && layer.parent?.name === 'Table'));
    for (const header of headers) {
      if (header.type !== 'FRAME') continue;
      header.name = 'Column names';
      header.fills = [paint('raised')];
      for (const cell of header.children) {
        const old = cell.type === 'FRAME' ? cell.children[0] : undefined;
        if (cell.type !== 'FRAME' || old?.type !== 'TEXT') continue;
        const next = columnName(old.characters);
        await applyScale(name, [next]);
        old.remove();
        cell.appendChild(next);
        next.textAutoResize = 'HEIGHT';
        next.layoutSizingHorizontal = 'FILL';
      }
      count += 1;
    }
  }
  return count;
}

/** Brings the alert and case screens of a file built by an earlier version in line with the code. */
export async function updateScreens(page: PageNode): Promise<number> {
  let count = 0;
  for (const name of Object.keys(DEVICES) as Device[]) {
    device = name;
    const find = (screenName: string) => {
      const node = page.children.find((child) => child.name === screenName + DEVICES[name].suffix);
      return node?.type === 'FRAME' ? node.children.find((layer): layer is FrameNode => layer.type === 'FRAME' && layer.name === 'Content') : undefined;
    };
    const has = (content: FrameNode, layerName: string) => content.findOne((layer) => layer.name === layerName) !== null;

    const alert = find('03 Alert detail');
    const oldBack = alert?.findOne((layer) => layer.name === 'Back' && layer.type === 'FRAME');
    if (alert && oldBack?.type === 'FRAME' && !has(alert, 'Back button')) {
      const back = backButton();
      await applyScale(name, [back]);
      oldBack.children.forEach((layer) => layer.remove());
      oldBack.appendChild(back);
      count += 1;
    }

    const item = find('07 Case detail');
    if (!item) continue;
    let isChanged = false;
    const oldHeader = item.children.find((layer) => layer.name === 'Page header');
    if (oldHeader && !has(item, 'Back button')) {
      const header = caseHeader();
      await applyScale(name, [header]);
      item.insertChild(item.children.indexOf(oldHeader), header);
      header.layoutSizingHorizontal = 'FILL';
      oldHeader.remove();
      // The version before this one had a line of its own for "Back".
      item.children.find((layer) => layer.name === 'Navigation')?.remove();
      isChanged = true;
    }
    const alerts = item.children.find((layer) => layer.name.startsWith('Panel: Alerts in this case'));
    if (alerts?.type === 'FRAME' && !alerts.children.some((layer) => layer.name === 'Hint')) {
      const hint = caseHint();
      await applyScale(name, [hint]);
      alerts.insertChild(1, hint);
      hint.textAutoResize = 'HEIGHT';
      hint.layoutSizingHorizontal = 'FILL';
      isChanged = true;
    }
    const tableHeader = item.findOne((layer) => layer.name === 'Table header');
    if (tableHeader && nameAlertStatus(tableHeader)) isChanged = true;
    if (isChanged) count += 1;
  }
  device = 'desktop';
  return count;
}

/** Brings the shortcuts popups in line with the code: new keys are added and texts are changed. */
export async function updateShortcuts(page: PageNode): Promise<number> {
  let count = 0;
  for (const name of Object.keys(DEVICES) as Device[]) {
    device = name;
    const popup = page.children.find((node) => node.name === POPUPS.shortcuts + DEVICES[name].suffix);
    if (popup?.type !== 'FRAME') continue;
    for (const [title, keys] of SHORTCUTS) {
      const group = popup.findOne((layer) => layer.name === `Group: ${title}`);
      const list = group?.type === 'FRAME' ? group.children.find((layer) => layer.name === 'Keys') : undefined;
      if (list?.type !== 'FRAME') continue;
      for (const [index, [key, action]] of keys.entries()) {
        const row = list.children.find((layer) => layer.name === `Key ${key}`);
        if (!row) {
          const added = shortcutRow(key, action);
          await applyScale(name, [added]);
          list.insertChild(index, added);
          added.layoutSizingHorizontal = 'FILL';
          count += 1;
          continue;
        }
        const label = row.type === 'FRAME' ? row.children.find((layer) => layer.type === 'TEXT') : undefined;
        if (label?.type !== 'TEXT' || label.characters === action) continue;
        label.characters = action;
        count += 1;
      }
    }
  }
  device = 'desktop';
  return count;
}

/** Popups and screens that later versions added. */
const laterScreens = (name: Device): [string, () => FrameNode][] => [[CLOSED_ALERT, closedAlertScreen], ...popupsFor(name)];

/** Popups that a device needs. In the queue, phones only show actions for selected alerts. */
const popupsFor = (name: Device) =>
  Object.entries(POPUP_BUILDERS).filter(([popup]) => name !== 'phone' || (popup !== POPUPS.closeOne && popup !== POPUPS.addOne));

/** Adds missing screens and popups beside the last screens of each device, and removes the screens they replace. */
export async function addMissingScreens(page: PageNode): Promise<{ added: FrameNode[]; removed: number }> {
  const added: FrameNode[] = [];
  const replaced: SceneNode[] = [];
  for (const name of Object.keys(DEVICES) as Device[]) {
    const { suffix } = DEVICES[name];
    const last = page.children.find((node) => node.name === '11 Error' + suffix);
    if (!last) continue;
    device = name;
    const old = page.children.filter((node) => OLD_SCREENS.some((screen) => node.name === screen + suffix));
    replaced.push(...old);
    for (const [screenName, build] of laterScreens(name)) {
      if (page.children.some((node) => node.name === screenName + suffix)) continue;
      // Everything that would be in the way, so nothing on the page gets covered.
      const others = page.children.filter((node) => !old.includes(node));
      const node = build();
      await applyScale(name, [node]);
      const inTheWay = others.filter((other) => other.y < last.y + node.height && other.y + other.height > last.y);
      node.x = Math.max(...inTheWay.map((other) => other.x + other.width)) + 160;
      node.y = last.y;
      added.push(node);
    }
  }
  device = 'desktop';
  // Removed last, so nothing is lost when something above fails.
  for (const node of replaced) node.remove();
  return { added, removed: replaced.length };
}

/**
 * Figma lets people set the dark layer behind a popup, but not plugins. A copy of a frame keeps it, so the
 * other popups move into copies of the shortcuts popup once that one has been set by hand.
 */
export function copyPopupBackground(page: PageNode): number {
  let count = 0;
  for (const { suffix } of Object.values(DEVICES)) {
    const find = (name: string) => page.children.find((node): node is FrameNode => node.type === 'FRAME' && node.name === name + suffix);
    const source = find(POPUPS.shortcuts);
    if (!source || source.overlayBackground.type === 'NONE') continue;
    for (const name of Object.values(POPUPS)) {
      const popup = find(name);
      if (!popup || popup.overlayBackground.type !== 'NONE') continue;
      const copy = source.clone();
      if (copy.overlayBackground.type === 'NONE') {
        // This version of Figma does not copy the setting. Leave everything as it was.
        copy.remove();
        return count;
      }
      for (const child of [...copy.children]) child.remove();
      copy.name = popup.name;
      copy.resize(popup.width, popup.height);
      for (const child of [...popup.children]) {
        copy.appendChild(child);
        if ('layoutSizingHorizontal' in child) child.layoutSizingHorizontal = 'FILL';
      }
      copy.layoutSizingVertical = 'HUG';
      copy.x = popup.x;
      copy.y = popup.y;
      popup.remove();
      count += 1;
    }
  }
  return count;
}

/** Creates every screen for desktops, large monitors, tablets and phones on the current page. */
export async function createScreens(): Promise<FrameNode[]> {
  const all: FrameNode[] = [];
  let y = 0;
  for (const name of Object.keys(DEVICES) as Device[]) {
    device = name;
    const screens = createDeviceScreens();
    const scale = await applyScale(name, screens);
    for (const node of screens) {
      if (isPopup(node.name)) continue;
      scrollInside(node, name);
      await scrollLastPart(node, name);
      await centreMessage(node, name);
      showNextPanels(node, name);
    }
    device = name;
    const perRow = isDesktop() ? 4 : screens.length;
    for (let start = 0; start < screens.length; start += perRow) {
      const row = screens.slice(start, start + perRow);
      row.forEach((node, index) => {
        node.x = index * (DEVICES[name].width * scale + 160);
        node.y = y;
      });
      y += Math.max(...row.map((node) => node.height)) + 160;
    }
    all.push(...screens);
  }
  device = 'desktop';
  return all;
}

/** A column of titled sections, used for the documentation pages. */
export function documentPage(title: string, intro: string, sections: SceneNode[]) {
  const page = frame(
    title,
    { dir: 'column', gap: '6', pad: '6', fill: 'canvas' },
    text(title, 'Figure'),
    text(intro, 'Body', 'text-secondary', { w: 720 }),
    ...sections,
  );
  return page;
}

export function section(title: string, description: string, ...children: SceneNode[]) {
  return frame(title, { dir: 'column', gap: '3' }, text(title, 'Heading'), ...(description ? [text(description, 'Body', 'text-secondary', { w: 720 })] : []), ...children);
}

export function swatch(name: ColorName, hex: string) {
  const box = frame('Colour', { w: 152, h: 56, radius: 'small', stroke: 'border-control' });
  box.fills = [paint(name)];
  return frame(name, { dir: 'column', gap: '1', w: 152 }, box, text(name, 'Small medium'), text(hex, 'Caption', 'text-muted'));
}
