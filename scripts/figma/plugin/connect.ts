import { scenarioLabels } from '../../../src/labels';
import { isPopup, POPUPS } from './screens';

/** The part after the name of a screen, and the name of its prototype flow. */
const FLOWS = [
  { suffix: '', flow: 'Laptop, 1440' },
  { suffix: ', 1920', flow: 'Large monitor, 1920' },
  { suffix: ', tablet', flow: 'Tablet' },
  { suffix: ', phone', flow: 'Phone' },
];

const PAGES: Record<string, string> = {
  Dashboard: '05 Shift dashboard',
  'Alert queue': '01 Alert queue',
  Cases: '06 Cases',
  System: '08 System',
};

const CLOSE_POPUP = 'close';

const labels = (node: SceneNode): string[] => {
  if (node.type === 'TEXT') return [node.characters];
  return 'findAll' in node ? node.findAll((layer) => layer.type === 'TEXT').map((layer) => (layer as TextNode).characters) : [];
};
const named = (...names: string[]) => (layer: SceneNode) => names.includes(layer.name);
/** What a layer does while the mouse is over it. A link of its own must not switch that off. */
async function hoverReactions(layer: SceneNode): Promise<Reaction[]> {
  if (layer.type !== 'INSTANCE') return [];
  const isHover = ({ trigger }: Reaction) => trigger?.type === 'ON_HOVER';
  const own = layer.reactions.filter(isHover);
  return own.length > 0 ? own : ((await layer.getMainComponentAsync())?.reactions.filter(isHover) ?? []);
}
const button = (label: string) => (layer: SceneNode) => layer.name === 'Button' && labels(layer)[0] === label;

/** Connects the screens of every device into a clickable prototype. Running it again gives the same result. */
export async function connectScreens(page: PageNode): Promise<{ count: number; missing: string[]; withoutHover: number }> {
  let count = 0;
  let withoutHover = 0;
  const missing: string[] = [];
  const starts: { nodeId: string; name: string }[] = [];

  for (const { suffix, flow } of FLOWS) {
    const find = (name: string) => page.children.find((node): node is FrameNode => node.type === 'FRAME' && node.name === name + suffix);
    const home = find(PAGES.Dashboard);
    if (!home) continue;
    starts.push({ nodeId: home.id, name: flow });

    /** Opens a screen, or the popup on top of the current screen. CLOSE_POPUP closes the popup. */
    const react = async (layer: SceneNode, to: string, trigger: Trigger) => {
      const target = find(to);
      if ((!target && to !== CLOSE_POPUP) || !('setReactionsAsync' in layer)) return false;
      const reaction: Reaction = {
        trigger,
        actions: [
          target
            ? { type: 'NODE', destinationId: target.id, navigation: isPopup(to) ? 'OVERLAY' : 'NAVIGATE', transition: null, resetScrollPosition: true, resetInteractiveComponents: true }
            : { type: 'CLOSE' },
        ],
      };
      try {
        const hover = await hoverReactions(layer);
        try {
          await layer.setReactionsAsync([reaction, ...hover]);
        } catch (error) {
          if (hover.length === 0) throw error;
          // The link matters more than the hover effect, so it is tried again without one.
          console.error('No hover effect:', layer.name, error);
          withoutHover += 1;
          await layer.setReactionsAsync([reaction]);
        }
      } catch (error) {
        // One refused connection should not stop the others. It is reported as not connected.
        console.error(layer.name, error);
        return false;
      }
      count += 1;
      return true;
    };
    /** Makes every matching layer of a screen open another screen. */
    const connect = async (from: string, matches: (layer: SceneNode) => boolean, to: string, what: string) => {
      const layers = find(from)?.findAll(matches) ?? [];
      const results: boolean[] = [];
      for (const layer of layers) results.push(await react(layer, to, { type: 'ON_CLICK' }));
      if (results.length === 0 || results.includes(false)) missing.push(`${from + suffix}: ${what}`);
    };

    const isPhone = suffix === ', phone';
    const withLinks = [
      '01 Alert queue', '02 Alert queue, three selected', '03 Alert detail', '04 Alert closed', '05 Shift dashboard', '06 Cases', '07 Case detail',
      '08 System', '09 Loading', '10 Empty', '11 Error',
    ];
    for (const from of isPhone ? ['12 Menu'] : withLinks) {
      const links = find(from)?.findOne(named('Phone menu', 'Top bar', 'Top bar tablet'));
      const list = links && 'findOne' in links ? links.findOne(named('Links')) : null;
      for (const [label, to] of Object.entries(PAGES)) {
        // Figma refuses a link from a screen to itself.
        if (to === from) continue;
        const link = list && 'children' in list ? list.children.find((child) => labels(child)[0] === label) : undefined;
        if (!link || !(await react(link, to, { type: 'ON_CLICK' }))) missing.push(`${from + suffix}: ${label}`);
      }
    }
    if (isPhone) {
      for (const from of withLinks) await connect(from, named('Menu button'), '12 Menu', 'Menu');
      await connect('12 Menu', named('Menu button', 'Shade'), '01 Alert queue', 'close the menu');
    }

    for (const from of isPhone ? ['12 Menu'] : withLinks) await connect(from, button('Shortcuts'), POPUPS.shortcuts, 'Shortcuts');
    await connect(POPUPS.shortcuts, button('Done'), CLOSE_POPUP, 'Done');
    await connect(POPUPS.shortcuts, named('Close window'), CLOSE_POPUP, 'close the window');

    // Phones only show these actions for selected alerts.
    if (!isPhone) {
      await connect('01 Alert queue', button('Add to case'), POPUPS.addOne, 'Add to case');
      await connect('01 Alert queue', button('Close'), POPUPS.closeOne, 'Close');
      for (const popup of [POPUPS.addOne, POPUPS.closeOne]) await connect(popup, button('Cancel'), CLOSE_POPUP, 'Cancel');
      await connect(POPUPS.addOne, button('Open case'), CLOSE_POPUP, 'Open case');
      await connect(POPUPS.closeOne, button('Close ALT-10460'), CLOSE_POPUP, 'Close ALT-10460');
    }
    await connect('02 Alert queue, three selected', button('Add to case'), POPUPS.addSelected, 'Add to case');
    await connect('02 Alert queue, three selected', button('Close'), POPUPS.closeSelected, 'Close');
    for (const popup of [POPUPS.addSelected, POPUPS.closeSelected]) await connect(popup, button('Cancel'), CLOSE_POPUP, 'Cancel');
    // The selection is cleared afterwards, so these go to the queue without one.
    await connect(POPUPS.addSelected, button('Open case'), '01 Alert queue', 'Open case');
    await connect(POPUPS.closeSelected, button('Close 3 alerts'), '01 Alert queue', 'Close 3 alerts');

    const alerts = named('Alert row', 'Alert card');
    for (const from of ['01 Alert queue', '02 Alert queue, three selected', '05 Shift dashboard', '07 Case detail']) {
      await connect(from, alerts, '03 Alert detail', 'alerts');
    }
    const isAlertCheckbox = (layer: SceneNode) => {
      if (layer.name !== 'Checkbox') return false;
      for (let parent = layer.parent; parent && parent.type !== 'PAGE'; parent = parent.parent) {
        if (alerts(parent as SceneNode)) return true;
      }
      return false;
    };
    await connect('01 Alert queue', isAlertCheckbox, '02 Alert queue, three selected', 'checkboxes');
    await connect('02 Alert queue, three selected', isAlertCheckbox, '01 Alert queue', 'checkboxes');
    await connect('02 Alert queue, three selected', button('Clear selection'), '01 Alert queue', 'Clear selection');

    for (const from of ['03 Alert detail', '04 Alert closed']) await connect(from, named('Back button'), '01 Alert queue', 'Back');
    await connect('03 Alert detail', button('Add to case'), POPUPS.addOpened, 'Add to case');
    await connect('03 Alert detail', button('Close alert'), POPUPS.closeOpened, 'Close alert');
    for (const popup of [POPUPS.addOpened, POPUPS.closeOpened]) await connect(popup, button('Cancel'), CLOSE_POPUP, 'Cancel');
    await connect(POPUPS.addOpened, button('Open case'), CLOSE_POPUP, 'Open case');
    await connect(POPUPS.closeOpened, button('Close ALT-10442'), '04 Alert closed', 'Close ALT-10442');
    await connect('04 Alert closed', named('Undo'), '03 Alert detail', 'Undo');
    await connect('04 Alert closed', button('Reopen'), '03 Alert detail', 'Reopen');

    // "See the queue", the open alerts per severity, and the analysts.
    await connect('05 Shift dashboard', (layer) => layer.type === 'TEXT' && layer.textDecoration === 'UNDERLINE', '01 Alert queue', 'links to the queue');
    // The whole row or tile can be clicked, as in the code, not only its text.
    await connect('05 Shift dashboard', (layer) => /^Row \d+$/.test(layer.name), '01 Alert queue', 'rows of the small tables');
    await connect('05 Shift dashboard', (layer) => layer.name === 'Number tile' && labels(layer)[0] === 'Open', '01 Alert queue', 'the number of open alerts');
    const isCase = (layer: SceneNode) =>
      layer.name.startsWith('Case: ') || (/^Row \d+$/.test(layer.name) && labels(layer).some((label) => label.startsWith('CASE-')));
    await connect('06 Cases', isCase, '07 Case detail', 'cases');

    await connect('07 Case detail', named('Back button'), '06 Cases', 'Back');

    // System > Scenario opens the loading, empty and error states. "Try again" shows the loading state, which then opens the queue.
    const isScenario = (layer: SceneNode) => layer.name === 'Menu' && labels(layer)[0] === 'Scenario';
    await connect('08 System', isScenario, POPUPS.scenario, 'Scenario');
    const scenarios = { normal: CLOSE_POPUP, slow: '09 Loading', empty: '10 Empty', error: '11 Error' };
    for (const [scenario, to] of Object.entries(scenarios)) {
      const label = scenarioLabels[scenario as keyof typeof scenarios];
      await connect(POPUPS.scenario, (layer) => layer.name === 'Menu option' && labels(layer)[0] === label, to, label);
    }
    await connect('11 Error', button('Try again'), '09 Loading', 'Try again');
    for (const from of ['09 Loading', '10 Empty', '11 Error']) await connect(from, button('Return to normal'), '01 Alert queue', 'Return to normal');
    const loading = find('09 Loading');
    if (!loading || !(await react(loading, '01 Alert queue', { type: 'AFTER_TIMEOUT', timeout: 2 }))) missing.push(`09 Loading${suffix}: open the queue`);
  }

  // The empty queue also has a flow of its own, so it can be shown directly.
  const empty = page.children.find((node) => node.name === '10 Empty');
  if (empty) starts.push({ nodeId: empty.id, name: 'Empty queue' });
  page.flowStartingPoints = starts;
  return { count, missing, withoutHover };
}
