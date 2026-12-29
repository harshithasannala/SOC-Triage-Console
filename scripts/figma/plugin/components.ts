import { durations, type ColorName } from '../../../src/design/tokens';
import { component, define, frame, icon, text, use } from './builder';

const SEVERITIES = ['Critical', 'High', 'Medium', 'Low', 'Info'] as const;

/** Columns shared by the table header and rows, so they always line up. The alert column takes the rest. */
const COLUMNS = { check: 40, severity: 112, host: 144, source: 88, status: 124, assignee: 132, response: 160, age: 100 };

const severityBars = (filled: number) =>
  [0, 1, 2, 3]
    .map((bar) => {
      const height = 3 + bar * 2.5;
      return `<rect x="${bar * 4 + 0.5}" y="${11.5 - height}" width="2" height="${height}" fill="${bar < filled ? 'ink' : 'none'}" stroke="ink"/>`;
    })
    .join('');

const STATUS_DOTS = {
  New: '<circle cx="5" cy="5" r="4" fill="none" stroke="ink" stroke-width="2"/>',
  'In progress': '<circle cx="5" cy="5" r="4" fill="none" stroke="ink" stroke-width="2"/><path d="M5 1a4 4 0 0 0 0 8z" fill="ink"/>',
  Closed: '<circle cx="5" cy="5" r="5" fill="ink"/>',
};
const chevron = () => icon('Arrow', 10, 6, '<path d="M1 1l4 4l4-4" fill="none" stroke="ink" stroke-width="1.5"/>', 'text');

const cell = (width: number, ...children: SceneNode[]) => frame('Cell', { dir: 'column', w: width, pad: [0, '3'] }, ...children);
const line = { w: 1392, pad: ['2', 0], align: 'center', stroke: 'border-subtle', sides: ['bottom'] } as const;

const ROWS: [string, ColorName | undefined, boolean][] = [
  ['Default', undefined, true],
  ['Hover', 'raised', true],
  ['Highlighted hover', 'raised', true],
  ['Selected hover', 'raised', true],
  ['No checkbox hover', 'raised', false],
  ['Highlighted', undefined, true],
  ['Selected', 'accent-tint', true],
  ['No checkbox', undefined, false],
];
const alertRow = ([state, fill, hasCheck]: (typeof ROWS)[number]) =>
  component(
    `State=${state}`,
    { ...line, sides: ['bottom'], fill },
    ...(hasCheck
      ? [
          frame(
            'Check',
            { w: COLUMNS.check, justify: 'center', ...(state.startsWith('Highlighted') ? { stroke: 'accent' as const, strokeWeight: 3, sides: ['left' as const] } : {}) },
            use('Checkbox', { Value: state.startsWith('Selected') ? 'On' : 'Off', 'Show label': false }),
          ),
        ]
      : []),
    cell(COLUMNS.severity, use('Severity badge')),
    frame('Alert', { dir: 'column', w: 'fill', pad: [0, '3'] }, text('Title', 'Body medium', 'text', { name: 'Title', w: 'fill' }), text('ID', 'Small', 'text-secondary', { name: 'ID' })),
    cell(COLUMNS.host, text('Host', 'Body', 'text', { name: 'Host' }), text('User', 'Small', 'text-secondary', { name: 'User' })),
    cell(COLUMNS.source, text('Source', 'Body', 'text', { name: 'Source' })),
    cell(COLUMNS.status, use('Status')),
    cell(COLUMNS.assignee, text('Assignee', 'Body', 'text', { name: 'Assignee' })),
    cell(COLUMNS.response, text('Response', 'Body', 'text', { name: 'Response' })),
    cell(COLUMNS.age, text('Age', 'Body', 'text', { name: 'Age' })),
  );

/** Component, then every variant that changes while the mouse is over it, and what it changes to. */
const HOVER: Record<string, [from: string, to: string][]> = {
  Button: ['Primary', 'Secondary', 'Quiet', 'Danger'].map((type) => [`Type=${type}, State=Default`, `Type=${type}, State=Hover`]),
  'Filter option': [['Value=Off', 'Value=Hover']],
  'Menu link': [['Current=No', 'Current=Hover']],
  'Alert row': [
    ['State=Default', 'State=Hover'],
    ['State=Highlighted', 'State=Highlighted hover'],
    ['State=Selected', 'State=Selected hover'],
    ['State=No checkbox', 'State=No checkbox hover'],
  ],
  ...Object.fromEntries(
    ['Back button', 'Page number', 'Close button', 'Chart bar', 'Drop area', 'Menu option'].map((name) => [name, [['State=Default', 'State=Hover']]]),
  ),
};

/** Makes the components change while the mouse is over them, as in the console. Every copy on the screens follows. */
export async function addHoverEffects(components: ComponentSetNode[]): Promise<number> {
  let count = 0;
  for (const set of components) {
    for (const [from, to] of HOVER[set.name] ?? []) {
      const source = set.children.find((variant) => variant.name === from);
      const target = set.children.find((variant) => variant.name === to);
      if (source?.type !== 'COMPONENT' || !target) throw new Error(`The component "${set.name}" has no variant "${source ? to : from}".`);
      if (source.reactions.some(({ trigger }) => trigger?.type === 'ON_HOVER')) continue;
      await source.setReactionsAsync([
        {
          trigger: { type: 'ON_HOVER' },
          actions: [
            {
              type: 'NODE',
              destinationId: target.id,
              navigation: 'CHANGE_TO',
              // The same time as "quick" in src/design/tokens.ts.
              transition: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: parseFloat(durations.quick) / 1000 },
            },
          ],
        },
      ]);
      count += 1;
    }
  }
  return count;
}

const withHover = (draw: (isHovered: boolean) => ComponentNode) => [draw(false), draw(true)];
const stateName = (isHovered: boolean) => `State=${isHovered ? 'Hover' : 'Default'}`;

export const createCloseButton = () =>
  define('Close button', 'Closes a window. Code: src/components/Dialog.tsx', withHover((isHovered) =>
    component(
      stateName(isHovered),
      { w: 32, h: 32, align: 'center', justify: 'center', radius: 'small', fill: isHovered ? 'hover' : undefined },
      icon('Cross', 16, 16, '<path d="M2 2l12 12M14 2L2 14" fill="none" stroke="ink" stroke-width="1.5"/>', isHovered ? 'text' : 'text-secondary'),
    ),
  ));

export const createChartBar = () =>
  define('Chart bar', 'One hour in the bar chart. Code: src/components/BarChart.tsx', withHover((isHovered) =>
    component(stateName(isHovered), { w: 32, h: 72, fill: isHovered ? 'accent-hover' : 'accent', radius: 'small' }),
  ));

export const FILE_ICON = '<path d="M17 1H4a3 3 0 0 0-3 3v24a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V11zM17 1v10h10M14 25v-9M10 20l4-4l4 4" fill="none" stroke="ink" stroke-width="2"/>';
export const createDropArea = () =>
  define('Drop area', 'Takes a dropped file, or opens the list of files. Code: src/screens/SystemScreen.tsx', withHover((isHovered) =>
    component(
      stateName(isHovered),
      { w: 480, gap: '3', pad: '3', align: 'center', justify: 'center', stroke: isHovered ? 'accent' : 'border-control', dashed: true, radius: 'medium' },
      icon('File', 28, 32, FILE_ICON, 'text-secondary'),
      frame('Hint', { gap: '1' }, text('Drop a JSON file here, or', 'Body', 'text-secondary'), text('click to choose one', 'Body', 'accent', { underline: true })),
    ),
  ), { dir: 'column' });

export const createMenuOption = () =>
  define('Menu option', 'One choice of an open menu.', withHover((isHovered) =>
    component(
      stateName(isHovered),
      { w: 320, h: 44, pad: [0, '3'], align: 'center', radius: 'small', stroke: 'border-control', fill: isHovered ? 'hover' : undefined },
      text('Option', 'Body', 'text', { name: 'Option' }),
    ),
  ), { texts: [{ name: 'Option', value: 'Option' }], dir: 'column' });

const filterOptionHover = () => component('Value=Hover', { pad: [0, '3'], h: 32, align: 'center', stroke: 'border-control', fill: 'hover' }, text('Option', 'Body', 'text', { name: 'Option' }));
const menuLinkHover = () => component('Current=Hover', { pad: [0, '3'], h: 52, align: 'center' }, text('Screen', 'Body', 'text', { name: 'Screen' }));

/** The hover variants that components of an earlier version do not have. */
export const LATER_VARIANTS: Record<string, Record<string, () => ComponentNode>> = {
  'Filter option': { 'Value=Hover': filterOptionHover },
  'Menu link': { 'Current=Hover': menuLinkHover },
  'Alert row': Object.fromEntries(ROWS.filter(([state]) => state.endsWith(' hover')).map((row) => [`State=${row[0]}`, () => alertRow(row)])),
};

/** The texts that the message component shows until a screen gives it others. */
export const EMPTY_SAMPLE = {
  Title: 'There are no cases',
  Explanation: 'Open one from the queue: select the related alerts and choose Add to case.',
};

export const createPageNumber = () =>
  define('Page number', 'One page of a list. The current page has a border, a tint and bold text. Code: src/components/Pagination.tsx',
    ['Default', 'Hover', 'Current'].map((state) => {
      const isCurrent = state === 'Current';
      return component(
        `State=${state}`,
        {
          w: 32, h: 32, align: 'center', justify: 'center', radius: 'small',
          fill: isCurrent ? 'accent-tint' : state === 'Hover' ? 'hover' : undefined,
          stroke: isCurrent ? 'accent' : state === 'Hover' ? 'border-control' : undefined,
        },
        text('1', isCurrent ? 'Body bold' : 'Body medium', isCurrent ? 'accent' : 'text', { name: 'Number' }),
      );
    }),
    { texts: [{ name: 'Number', value: '1' }] },
  );

/** The page numbers of the first page. On phones they share the whole width. */
export const pageList = (isPhone = false) =>
  frame(
    'Pages',
    { gap: '1', align: 'center', w: isPhone ? 'fill' : undefined },
    ...['1', '2', '3', '4', '5', '…', '20'].map((label, index) => {
      const size = { w: isPhone ? 'fill' : 32, h: isPhone ? 44 : 32 } as const;
      return label === '…'
        ? frame('Gap', { ...size, align: 'center', justify: 'center' }, text(label, 'Body', 'text-muted'))
        : use('Page number', { State: index === 0 ? 'Current' : 'Default', Number: label }, size);
    }),
  );

export const createBackButton = () =>
  define('Back button', 'The way back to the page before this one. Always at the top left. Code: src/components/BackButton.tsx', withHover((isHovered) =>
    component(
      stateName(isHovered),
      { gap: '2', pad: [0, '3'], h: 32, align: 'center', justify: 'center', radius: 'small', fill: isHovered ? 'hover' : undefined },
      icon('Arrow', 16, 16, '<path d="M14 8H2.5M7.5 3l-5 5 5 5" fill="none" stroke="ink" stroke-width="1.75"/>', 'accent'),
      text('Back', 'Body medium', 'accent'),
      frame('Shortcut', { pad: [0, '1'], stroke: 'accent', radius: 'small', justify: 'center' }, text('B', 'Key', 'accent')),
    ),
  ), { toggles: ['Shortcut'] });

export function createToast() {
  const undo = () => {
    const button = use('Button', { Type: 'Secondary', Label: 'Undo', 'Shortcut key': 'U' });
    button.name = 'Undo';
    return button;
  };
  return define(
    'Toast',
    'Confirms an action. Success goes away after 6 seconds, or 10 seconds with Undo. An error stays until it is dismissed. Code: src/components/Toast.tsx',
    (['Success', 'Danger'] as const).map((tone) =>
      component(
        `Tone=${tone}`,
        { w: 464, pad: ['2', '3'], gap: '3', align: 'center', fill: 'raised', stroke: tone === 'Success' ? 'success' : 'danger', strokeWeight: 4, sides: ['left'], radius: 'medium' },
        text('Message', 'Body', 'text', { name: 'Message', w: 'fill' }),
        undo(),
        use('Button', { Type: 'Quiet', Label: 'Dismiss', 'Show shortcut': false }),
      ),
    ),
    { texts: [{ name: 'Message', value: 'Closed ALT-10460 as false positive.' }], toggles: ['Undo'], dir: 'column' },
  );
}

/** Creates every component in the order they depend on each other. Returns them for the component page. */
export function createComponents(): (ComponentNode | ComponentSetNode)[] {
  const all: (ComponentNode | ComponentSetNode)[] = [];
  const add: typeof define = (...input) => {
    const node = define(...input);
    all.push(node);
    return node;
  };

  add('Key', 'A keyboard key. Shown on every button that has a shortcut.', [
    component('Key', { pad: [0, '1'], stroke: 'border-control', radius: 'small', justify: 'center' }, text('A', 'Key', 'text', { name: 'Key name' })),
  ], { texts: [{ name: 'Key name', value: 'A' }] });

  const BUTTONS: Record<string, { fill?: ColorName; hover: ColorName; stroke?: ColorName; ink: ColorName }> = {
    Primary: { fill: 'accent', hover: 'accent-hover', ink: 'on-accent' },
    Secondary: { hover: 'hover', stroke: 'border-control', ink: 'text' },
    Quiet: { hover: 'hover', ink: 'accent' },
    Danger: { fill: 'danger', hover: 'danger-hover', ink: 'on-danger' },
  };
  add(
    'Button',
    'Use one primary button for the main action of a screen or window. Code: src/components/Button.tsx',
    Object.entries(BUTTONS).flatMap(([type, look]) =>
      ['Default', 'Hover', 'Focus', 'Disabled'].map((state) => {
        const isDisabled = state === 'Disabled';
        const ink = isDisabled ? 'text-muted' : look.ink;
        return component(
          `Type=${type}, State=${state}`,
          {
            gap: '2', pad: [0, '3'], h: 32, align: 'center', justify: 'center', radius: 'small',
            fill: isDisabled ? undefined : state === 'Hover' ? look.hover : look.fill,
            stroke: state === 'Focus' ? 'focus' : isDisabled ? 'border-control' : look.stroke,
            strokeWeight: state === 'Focus' ? 2 : 1,
            dashed: isDisabled,
          },
          text('Button', 'Body medium', ink, { name: 'Label' }),
          frame('Shortcut', { pad: [0, '1'], stroke: ink, radius: 'small', justify: 'center' }, text('A', 'Key', ink, { name: 'Shortcut key' })),
        );
      }),
    ),
    { texts: [{ name: 'Label', value: 'Button' }, { name: 'Shortcut key', value: 'A' }], toggles: ['Shortcut'], wrapAt: 480 },
  );
  all.push(createBackButton());

  add(
    'Severity badge',
    'Severity has a word, bars and a colour, so colour is never the only sign. Code: src/components/SeverityBadge.tsx',
    SEVERITIES.map((level, index) => {
      const color = level.toLowerCase() as ColorName;
      return component(
        `Level=${level}`,
        { gap: '2', pad: [0, '2'], h: 24, align: 'center', radius: 'small', fill: `${color}-tint` as ColorName },
        icon('Bars', 15, 12, severityBars(4 - index), color),
        text(level, 'Small bold', color, { name: 'Level' }),
      );
    }),
  );

  const STATUSES: [string, keyof typeof STATUS_DOTS, ColorName][] = [
    ['New', 'New', 'status-new'],
    ['In progress', 'In progress', 'status-progress'],
    ['Closed', 'Closed', 'status-closed'],
    ['Open', 'New', 'status-new'],
    ['Contained', 'In progress', 'status-progress'],
  ];
  add(
    'Status',
    'The state of an alert or a case. The dot is empty, half or full. Code: src/components/StatusBadge.tsx',
    STATUSES.map(([status, dot, color]) =>
      component(`Status=${status}`, { gap: '2', align: 'center' }, icon('Dot', 10, 10, STATUS_DOTS[dot], color), text(status, color === 'status-new' ? 'Body medium' : 'Body', color, { name: 'Status name' })),
    ),
  );

  const CHECKS: [string, string][] = [
    ['Off', ''],
    ['On', '<path d="M4 8l3 3l5-6" fill="none" stroke="ink" stroke-width="2"/>'],
    ['Partly on', '<path d="M4 8h8" fill="none" stroke="ink" stroke-width="2"/>'],
  ];
  add(
    'Checkbox',
    'Partly on means that some items on the page are selected. Code: src/components/Checkbox.tsx',
    CHECKS.map(([value, mark]) => {
      const isOn = value !== 'Off';
      return component(
        `Value=${value}`,
        { gap: '2', align: 'center', h: 24 },
        frame('Box', { w: 16, h: 16, radius: 'small', fill: isOn ? 'accent' : 'canvas', stroke: isOn ? 'accent' : 'border-control' }, ...(mark ? [icon('Mark', 16, 16, mark, 'on-accent')] : [])),
        text('Label', 'Body', 'text', { name: 'Label' }),
      );
    }),
    { texts: [{ name: 'Label', value: 'Label' }], toggles: ['Label'] },
  );

  add(
    'Text field',
    'Give every field a visible label. An error says how to fix the problem. Code: src/components/Field.tsx',
    (['Empty', 'Filled', 'Focus', 'Error'] as const).map((state) =>
      component(
        `State=${state}`,
        { dir: 'column', gap: '1', w: 280 },
        text('Label', 'Small medium', 'text-secondary', { name: 'Label' }),
        frame(
          'Box',
          { w: 'fill', h: 32, pad: [0, '2'], align: 'center', radius: 'small', fill: 'canvas', stroke: state === 'Error' ? 'danger' : state === 'Focus' ? 'focus' : 'border-control', strokeWeight: state === 'Focus' ? 2 : 1 },
          text('Value', 'Body', state === 'Empty' ? 'text-muted' : 'text', { name: 'Value', w: 'fill' }),
        ),
        ...(state === 'Error' ? [text('Enter a title for the case.', 'Small', 'danger', { name: 'Error', w: 'fill' })] : []),
      ),
    ),
    { texts: [{ name: 'Label', value: 'Label' }, { name: 'Value', value: 'Value' }], wrapAt: 640 },
  );

  add('Menu', 'A choice of one value. Code: Select in src/components/Field.tsx', [
    component(
      'Menu',
      { dir: 'column', gap: '1', w: 132 },
      text('Label', 'Small medium', 'text-secondary', { name: 'Label' }),
      frame('Box', { w: 'fill', h: 32, pad: [0, '3'], gap: '2', align: 'center', radius: 'small', fill: 'canvas', stroke: 'border-control' }, text('Value', 'Body', 'text', { name: 'Value', w: 'fill' }), chevron()),
    ),
  ], { texts: [{ name: 'Label', value: 'Label' }, { name: 'Value', value: 'Value' }], toggles: ['Label'] });

  add('Text area', 'Longer text, such as a note or a reason. Code: src/components/Field.tsx', [
    component(
      'Text area',
      { dir: 'column', gap: '1', w: 340 },
      text('Label', 'Small medium', 'text-secondary', { name: 'Label' }),
      frame('Box', { w: 'fill', h: 73, pad: ['1', '2'], radius: 'small', fill: 'canvas', stroke: 'border-control' }),
      text('Hint', 'Small', 'text-muted', { name: 'Hint', w: 'fill' }),
    ),
  ], { texts: [{ name: 'Label', value: 'Add a note' }, { name: 'Hint', value: 'Press Ctrl+Enter to save, or Esc to leave the box.' }], toggles: ['Hint'] });

  add(
    'Filter option',
    'One value of a filter. Put several side by side in a filter group.',
    [
      component('Value=Off', { pad: [0, '3'], h: 32, align: 'center', stroke: 'border-control' }, text('Option', 'Body', 'text', { name: 'Option' })),
      component('Value=On', { pad: [0, '3'], h: 32, align: 'center', stroke: 'accent', fill: 'accent-tint' }, text('Option', 'Body bold', 'accent', { name: 'Option' })),
      filterOptionHover(),
    ],
    { texts: [{ name: 'Option', value: 'Option' }] },
  );
  const group = (label: string, options: [string, boolean][]) => [
    text(label, 'Small medium', 'text-secondary'),
    frame('Options', {}, ...options.map(([option, isOn]) => use('Filter option', { Value: isOn ? 'On' : 'Off', Option: option }))),
  ];
  add('Filter group', 'Turns values of one filter on or off. Code: src/components/FilterGroup.tsx', [
    component('Filter=Severity', { dir: 'column', gap: '1' }, ...group('Severity', SEVERITIES.map((level) => [level, false]))),
    component('Filter=Status', { dir: 'column', gap: '1' }, ...group('Status', [['New', false], ['In progress', false], ['Closed', false]])),
  ], { dir: 'column' });

  add(
    'Menu link',
    'A link in the top bar.',
    [
      component('Current=No', { pad: [0, '3'], h: 52, align: 'center' }, text('Screen', 'Body', 'text-secondary', { name: 'Screen' })),
      component('Current=Yes', { pad: [0, '3'], h: 52, align: 'center', stroke: 'accent', strokeWeight: 2, sides: ['bottom'] }, text('Screen', 'Body bold', 'text', { name: 'Screen' })),
      menuLinkHover(),
    ],
    { texts: [{ name: 'Screen', value: 'Screen' }] },
  );
  const screens = ['Dashboard', 'Alert queue', 'Cases', 'System'];
  add(
    'Top bar',
    'The same on every screen. Code: src/app/Layout.tsx',
    screens.map((current) =>
      component(
        `Screen=${current}`,
        { w: 1440, h: 52, pad: [0, '5'], gap: '4', align: 'center', fill: 'surface', stroke: 'border-subtle', sides: ['bottom'] },
        text('SOC triage', 'Heading'),
        frame('Links', { w: 'fill', gap: '1' }, ...screens.map((screen) => use('Menu link', { Current: screen === current ? 'Yes' : 'No', Screen: screen }))),
        use('Button', { Type: 'Quiet', Label: 'Shortcuts', 'Shortcut key': '?' }),
        use('Menu', { Value: 'Asha Menon', 'Show label': false }),
      ),
    ),
    { dir: 'column' },
  );

  add(
    'Top bar tablet',
    'The top bar on tablets: the same links with less space. Code: src/app/Layout.module.css',
    screens.map((current) =>
      component(
        `Screen=${current}`,
        { w: 768, h: 52, pad: [0, '4'], gap: '2', align: 'center', fill: 'surface', stroke: 'border-subtle', sides: ['bottom'] },
        text('SOC triage', 'Heading'),
        frame(
          'Links',
          { w: 'fill' },
          ...screens.map((screen) =>
            frame(
              screen,
              { pad: [0, '2'], h: 52, align: 'center', ...(screen === current ? { stroke: 'accent' as const, strokeWeight: 2, sides: ['bottom' as const] } : {}) },
              text(screen, screen === current ? 'Body bold' : 'Body', screen === current ? 'text' : 'text-secondary'),
            ),
          ),
        ),
        use('Button', { Type: 'Quiet', Label: 'Shortcuts', 'Shortcut key': '?' }),
        use('Menu', { Value: 'Asha Menon', 'Show label': false }),
      ),
    ),
    { dir: 'column' },
  );

  const phoneBar = (isOpen: boolean) =>
    frame(
      'Bar',
      { w: 'fill', h: 56, pad: [0, '4'], align: 'center', stroke: 'border-subtle', sides: ['bottom'] },
      text('SOC triage', 'Heading', 'text', { w: 'fill' }),
      frame(
        'Menu button',
        { h: 44, pad: [0, '3'], gap: '2', align: 'center', radius: 'small', stroke: 'border-control' },
        icon('Icon', 16, 16, `<path d="${isOpen ? 'M3 3l10 10M13 3L3 13' : 'M1 3h14M1 8h14M1 13h14'}" fill="none" stroke="ink" stroke-width="2"/>`, 'text'),
        text('Menu', 'Body medium'),
      ),
    );
  add('Top bar phone', 'One line that stays in view. The links are in the phone menu. Code: src/app/Layout.tsx', [
    component('Top bar phone', { w: 375, fill: 'surface' }, phoneBar(false)),
  ]);
  add('Phone menu', 'Opens from the top bar on phones. It closes with Menu, Esc or a tap beside it. Code: src/app/Layout.tsx', [
    component(
      'Phone menu',
      { dir: 'column', w: 375, fill: 'surface', stroke: 'border-control', sides: ['bottom'] },
      phoneBar(true),
      frame(
        'Items',
        { dir: 'column', w: 'fill', pad: ['3', '4'], gap: '3' },
        frame(
          'Links',
          { dir: 'column', w: 'fill' },
          ...screens.map((screen) => {
            const isCurrent = screen === 'Alert queue';
            return frame(
              screen,
              { w: 'fill', h: 48, pad: [0, '3'], align: 'center', ...(isCurrent ? { fill: 'accent-tint' as const, stroke: 'accent' as const, strokeWeight: 3, sides: ['left' as const] } : {}) },
              text(screen, isCurrent ? 'Body bold' : 'Body', isCurrent ? 'text' : 'text-secondary'),
            );
          }),
        ),
        use('Button', { Type: 'Quiet', Label: 'Shortcuts', 'Show shortcut': false }, { h: 48 }),
        use('Menu', { Label: 'Working as', Value: 'Asha Menon' }, { w: 'fill' }),
      ),
    ),
  ]);

  const heading = (label: string, width: number | 'fill') => frame(label, { w: width, pad: [0, '3'] }, text(label, 'Body bold', 'text'));
  const headings = (hasCheck: boolean) => [
    ...(hasCheck ? [frame('Check', { w: COLUMNS.check, justify: 'center' }, use('Checkbox', { 'Show label': false }))] : []),
    heading('Severity', COLUMNS.severity),
    heading('Alert', 'fill'),
    heading('Host and user', COLUMNS.host),
    heading('Source', COLUMNS.source),
    heading('Status', COLUMNS.status),
    heading('Assignee', COLUMNS.assignee),
    heading('Response', COLUMNS.response),
    heading('Age', COLUMNS.age),
  ];
  add(
    'Table header',
    'Column names for alert rows.',
    [component('Checkbox=Yes', { ...line, sides: ['bottom'], fill: 'raised' }, ...headings(true)), component('Checkbox=No', { ...line, sides: ['bottom'], fill: 'raised' }, ...headings(false))],
    { dir: 'column' },
  );

  add(
    'Alert row',
    'One alert in the queue, a case or the dashboard. Severity, status and all texts can be changed. Code: src/screens/AlertTable.tsx',
    ROWS.map(alertRow),
    {
      dir: 'column',
      texts: [
        { name: 'Title', value: 'Mass file rename on WS-FIN-030' },
        { name: 'ID', value: 'ALT-10460' },
        { name: 'Host', value: 'WS-FIN-030' },
        { name: 'User', value: 'l.costa' },
        { name: 'Source', value: 'Endpoint' },
        { name: 'Assignee', value: 'Unassigned' },
        { name: 'Response', value: 'Due in 12 min' },
        { name: 'Age', value: '3 min' },
      ],
    },
  );

  const fact = (label: string, ...values: TextNode[]) =>
    frame('Fact', { dir: 'column', w: 'fill' }, text(label, 'Small', 'text-muted', { name: `Label: ${label}` }), ...values);
  const value = (name: string) => text(name, 'Body', 'text', { name, w: 'fill' });
  const facts = (size: string) => {
    const host = fact('Host and user', value('Host'), text('User', 'Small', 'text-secondary', { name: 'User' }));
    const others = ['Source', 'Assignee', 'Response', 'Age'].map((name) => fact(name, value(name)));
    if (size === 'Tablet') return [frame('Facts', { w: 'fill', gap: '3' }, host, ...others)];
    // The alert itself shows its source. Leaving it out keeps the card short.
    const [source, assignee, response, age] = others;
    source.visible = false;
    return [
      frame('Facts 1', { w: 'fill', gap: '3' }, host, source, assignee),
      frame('Facts 2', { w: 'fill', gap: '3' }, response, age),
    ];
  };
  add(
    'Alert card',
    'An alert on tablets and phones, where the table has no room for its columns. Code: src/screens/AlertTable.module.css',
    [['Phone', 343], ['Tablet', 720]].flatMap(([size, width]) =>
      ROWS.filter(([state]) => !/hover$/i.test(state)).map(([state, fill, hasCheck]) =>
        component(
          `Size=${size}, State=${state}`,
          {
            dir: 'column', w: width as number, pad: '3', gap: '2', fill,
            stroke: state === 'Highlighted' ? 'accent' : 'border-subtle',
            strokeWeight: state === 'Highlighted' ? 3 : 1,
            sides: [state === 'Highlighted' ? 'left' : 'bottom'],
          },
          frame(
            'Top line',
            { w: 'fill', gap: '2', align: 'center' },
            ...(hasCheck ? [use('Checkbox', { Value: state === 'Selected' ? 'On' : 'Off', 'Show label': false })] : []),
            frame('Severity', { w: 'fill' }, use('Severity badge')),
            use('Status'),
          ),
          frame('Alert', { dir: 'column', w: 'fill' }, text('Title', 'Body medium', 'text', { name: 'Title', w: 'fill' }), text('ID', 'Small', 'text-secondary', { name: 'ID' })),
          ...facts(size as string),
        ),
      ),
    ),
    {
      wrapAt: 1552,
      texts: [
        { name: 'Title', value: 'Mass file rename on WS-FIN-030' },
        { name: 'ID', value: 'ALT-10460' },
        { name: 'Host', value: 'WS-FIN-030' },
        { name: 'User', value: 'l.costa' },
        { name: 'Source', value: 'Endpoint' },
        { name: 'Assignee', value: 'Unassigned' },
        { name: 'Response', value: 'Due in 12 min' },
        { name: 'Age', value: '3 min' },
      ],
    },
  );

  all.push(createPageNumber());
  add('Page numbers', 'Moves between pages of the queue. Code: src/components/Pagination.tsx', [
    component(
      'Page numbers',
      { w: 1392, pad: '3', gap: '2', align: 'center' },
      text('Range', 'Body', 'text-secondary', { name: 'Range', w: 'fill' }),
      pageList(),
    ),
  ], { texts: [{ name: 'Range', value: '1 to 25 of 500 alerts' }] });

  add('Panel header', 'The title of a panel. The panel itself is a frame with the "surface" colour. Code: src/components/Panel.tsx', [
    component('Panel header', { w: 340, h: 32, gap: '3', align: 'center' }, text('Panel title', 'Heading', 'text', { name: 'Panel title', w: 'fill' }), frame('Action', {}, use('Button', { Type: 'Quiet', Label: 'Copy evidence', 'Show shortcut': false }))),
  ], { texts: [{ name: 'Panel title', value: 'Panel title' }], toggles: ['Action'] });

  add(
    'Number tile',
    'One number for the shift. Needs action is only for numbers that someone must act on. Code: src/components/StatTile.tsx',
    [false, true].map((needsAction) =>
      component(
        `Needs action=${needsAction ? 'Yes' : 'No'}`,
        { dir: 'column', w: 265, pad: ['3', '4'], radius: 'medium', fill: 'surface', stroke: needsAction ? 'danger' : 'border-subtle' },
        text('Label', 'Body', 'text-secondary', { name: 'Label', w: 'fill' }),
        text('0', 'Figure', needsAction ? 'danger' : 'text', { name: 'Number' }),
        text('Detail', 'Small', 'text-muted', { name: 'Detail', w: 'fill' }),
      ),
    ),
    { texts: [{ name: 'Label', value: 'Open' }, { name: 'Number', value: '120' }, { name: 'Detail', value: 'Detail' }], toggles: ['Detail'] },
  );

  add('Detail row', 'A label and its value. Code: src/components/DetailList.tsx', [
    component('Font=Text', { w: 340, gap: '3' }, text('Label', 'Body', 'text-muted', { name: 'Label', w: 128 }), text('Value', 'Body', 'text', { name: 'Value', w: 'fill' })),
    component('Font=Code', { w: 340, gap: '3' }, text('Label', 'Body', 'text-muted', { name: 'Label', w: 128 }), text('Value', 'Code', 'text', { name: 'Value', w: 'fill' })),
  ], { texts: [{ name: 'Label', value: 'Host' }, { name: 'Value', value: 'SRV-DC01' }], dir: 'column' });

  add(
    'Timeline event',
    'One piece of evidence. The last event is the alert itself. Code: src/components/Timeline.tsx',
    [false, true].map((isAlert) =>
      component(
        `Type=${isAlert ? 'Alert raised' : 'Evidence'}`,
        { w: 640, gap: '3' },
        text('00:00:00', 'Code', 'text-secondary', { name: 'Time' }),
        icon('Dot', 12, 21, isAlert ? '<circle cx="6" cy="10" r="6" fill="ink"/>' : '<circle cx="6" cy="10" r="5" fill="none" stroke="ink" stroke-width="2"/>', isAlert ? 'accent' : 'border-control'),
        ...(isAlert ? [] : [frame('Tag', { pad: [0, '1'], stroke: 'border-control', radius: 'small' }, text('Process', 'Caption', 'text-secondary', { name: 'Kind' }))]),
        text('Event', 'Body medium', 'text', { name: 'Event', w: 'fill' }),
      ),
    ),
    { texts: [{ name: 'Time', value: '15:40:58' }, { name: 'Kind', value: 'Process' }, { name: 'Event', value: 'rundll32.exe opened lsass.exe' }], dir: 'column' },
  );

  add(
    'Outcome',
    'A choice in the window that closes an alert. Code: src/screens/CloseAlertsDialog.tsx',
    [false, true].map((isOn) =>
      component(
        `Chosen=${isOn ? 'Yes' : 'No'}`,
        { w: 464, pad: ['2', '3'], gap: '3', align: 'center', radius: 'small', stroke: isOn ? 'accent' : 'border-control', fill: isOn ? 'accent-tint' : undefined },
        icon('Radio', 16, 16, `<circle cx="8" cy="8" r="7" fill="none" stroke="ink"/>${isOn ? '<circle cx="8" cy="8" r="4" fill="ink"/>' : ''}`, isOn ? 'accent' : 'border-control'),
        frame('Texts', { dir: 'column', w: 'fill' }, text('Outcome', 'Body medium', 'text', { name: 'Outcome' }), text('Meaning', 'Small', 'text-secondary', { name: 'Meaning', w: 'fill' })),
        use('Key', { 'Key name': '1' }),
      ),
    ),
    { texts: [{ name: 'Outcome', value: 'True positive' }, { name: 'Meaning', value: 'The activity was malicious or broke policy.' }], dir: 'column' },
  );

  const BANNERS: [string, ColorName, ColorName, string][] = [
    ['Warning', 'warning', 'warning-tint', 'Test scenario is on: Slow (loading states).'],
    ['Success', 'success', 'success-tint', 'Imported 2 alerts.'],
    ['Danger', 'danger', 'danger-tint', 'Connection lost. The numbers on this page may be out of date.'],
  ];
  add(
    'Banner',
    'A message about the whole console that stays on the page. Code: src/components/Banner.tsx',
    BANNERS.map(([tone, color, tint]) =>
      component(
        `Tone=${tone}`,
        { w: 1440, pad: ['2', '4'], gap: '4', align: 'center', fill: tint, stroke: color, strokeWeight: 3, sides: ['left'] },
        text('Message', 'Body', 'text', { name: 'Message', w: 'fill' }),
        frame('Action', {}, use('Button', { Type: 'Secondary', Label: 'Return to normal', 'Show shortcut': false })),
      ),
    ),
    { texts: [{ name: 'Message', value: BANNERS[0][3] }], toggles: ['Action'], dir: 'column' },
  );

  add(
    'State message',
    'Shown when there is nothing to list or something failed. Always say what to do next. Code: src/components/StateMessage.tsx',
    [false, true].map((isError) =>
      component(
        `Type=${isError ? 'Error' : 'Empty'}`,
        { dir: 'column', w: 640, pad: '5', gap: '2', align: 'center', ...(isError ? { fill: 'danger-tint' as const, stroke: 'danger' as const, strokeWeight: 3, sides: ['left' as const] } : {}) },
        text('Title', 'Heading', 'text', { name: 'Title', w: 'fill', align: 'CENTER' }),
        text('Explanation', 'Body', isError ? 'text' : 'text-secondary', { name: 'Explanation', w: 'fill', align: 'CENTER' }),
        frame('Action', {}, use('Button', { Type: 'Secondary', Label: isError ? 'Try again' : 'Go to the alert queue', 'Show shortcut': false })),
      ),
    ),
    { texts: [{ name: 'Title', value: EMPTY_SAMPLE.Title }, { name: 'Explanation', value: EMPTY_SAMPLE.Explanation }], toggles: ['Action'], dir: 'column' },
  );

  all.push(createToast());

  add('Loading line', 'Holds the space of content that is still loading. Code: src/components/Skeleton.tsx', [
    component('Loading line', { w: 480, h: 20, radius: 'small', fill: 'raised' }),
  ]);
  all.push(createCloseButton(), createChartBar(), createDropArea(), createMenuOption());

  return all;
}
