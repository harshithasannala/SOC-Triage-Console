/** Builds the SOC triage design system in an empty Figma file. In a file it built earlier, it adds what is missing and connects the screens. */
import { contrastRatio } from '../../../src/design/contrast';
import { contrastRules, darkColors, radii, spacing, type ColorName } from '../../../src/design/tokens';
import { createTextStyles, createVariables, finishPending, loadExisting, frame, text, textStyleNames, type RadiusName, type SpaceName } from './builder';
import { addHoverEffects, createComponents } from './components';
import { connectScreens } from './connect';
import { addMissingScreens, copyPopupBackground, createScreens, documentPage, fixScrolling, isPopup, section, swatch, updateComponents, updateScreens, updatePhonePages, updateShortcuts, updateSmallHeadings, updateTableHeaders, useHoverComponents } from './screens';

function createFoundations() {
  const colors = Object.entries(darkColors) as [ColorName, string][];
  const pairs = contrastRules.flatMap((rule) => rule.backgrounds.map((background) => ({ ...rule, background })));
  return documentPage('Foundations', 'Colours, type, spacing and corners. Every value is a variable or a style with the same name as in the code.', [
    section('Colour', 'Names describe the job of a colour. Use the variable, never the hex value.',
      frame('Colours', { w: 1344, gap: '4', wrap: true }, ...colors.map(([name, hex]) => swatch(name, hex)))),
    section('Contrast', 'Every pair the console uses, with its measured contrast. Text needs at least 4.5. Borders and focus rings need at least 3.',
      frame('Pairs', { w: 1344, gap: '2', wrap: true },
        ...pairs.map(({ foreground, background }) =>
          frame(`${foreground} on ${background}`, { w: 260, pad: ['2', '3'], fill: background, stroke: 'border-subtle', radius: 'small' },
            text(`${foreground} on ${background}`, 'Small', foreground, { w: 'fill' }),
            text(contrastRatio(darkColors[foreground], darkColors[background]).toFixed(1), 'Small bold', foreground))))),
    section('Type', 'IBM Plex Sans for reading. IBM Plex Mono for values that are compared character by character.',
      ...textStyleNames.map((name) => text(`${name}: Mass file rename on WS-FIN-030`, name, 'text', { name }))),
    section('Spacing', '',
      ...(Object.keys(spacing) as SpaceName[]).map((name) =>
        frame(`space/${name}`, { gap: '3', align: 'center' },
          text(`space/${name}, ${parseFloat(spacing[name]) * 16} px`, 'Body', 'text', { w: 140 }),
          frame('Example', { w: parseFloat(spacing[name]) * 16, h: 16, fill: 'accent' })))),
    section('Corners', '',
      frame('Corners', { gap: '4' },
        ...(Object.keys(radii) as RadiusName[]).map((name) =>
          frame(`radius/${name}`, { w: 160, h: 64, align: 'center', justify: 'center', fill: 'raised', stroke: 'border-control', radius: name }, text(`${name}, ${radii[name]}`))))),
  ]);
}

/** Connects the screens of a page and says what happened. */
async function connect(page: PageNode) {
  const { count, missing, withoutHover } = await connectScreens(page);
  if (missing.length > 0) console.warn(`Not connected:\n${missing.join('\n')}`);
  return `${count} connections${missing.length > 0 ? `, ${missing.length} not found (${missing.slice(0, 3).join('; ')})` : ''}${withoutHover > 0 ? `, ${withoutHover} links without a hover effect` : ''}.`;
}

const componentSets = (page: PageNode) => page.findAll((node) => node.type === 'COMPONENT_SET') as ComponentSetNode[];

async function run() {
  const existing = figma.root.children.find((page) => page.name === 'Screens');
  if (existing) {
    figma.notify('Updating the screens. This can take a minute.');
    await figma.setCurrentPageAsync(existing);
    const before = new Set(existing.children.map((node) => node.id));
    let added: FrameNode[];
    let removed = 0;
    let newComponents = 0;
    let updated = 0;
    let shortcuts = 0;
    let hoverEffects = 0;
    let scrolling = 0;
    let centred = 0;
    let resized = 0;
    let spaced = 0;
    let headers = 0;
    let problem = '';
    try {
      const components = figma.root.children.find((page) => page.name === 'Components');
      if (!components) throw new Error('The page "Components" was renamed or deleted.');
      await loadExisting(components);
      newComponents = updateComponents(components);
      ({ added, removed } = await addMissingScreens(existing));
      updated = await updateScreens(existing);
      shortcuts = await updateShortcuts(existing);
      updated += await useHoverComponents(existing);
      updated += updatePhonePages(existing) + updateSmallHeadings(existing);
      headers = await updateTableHeaders(components, existing);
      hoverEffects = await addHoverEffects(componentSets(components));
      ({ scrolling, centred, resized, spaced } = await fixScrolling(existing));
      await finishPending();
      await finishPending();
    } catch (error) {
      // Leave the file as it was, and still connect the screens that are there.
      for (const node of existing.children.filter(({ id }) => !before.has(id))) node.remove();
      added = [];
      problem = ` Not everything was updated: ${error instanceof Error ? error.message : String(error)}`;
    }
    const darkened = copyPopupBackground(existing);
    const connections = await connect(existing);
    if (added.length > 0) figma.viewport.scrollAndZoomIntoView(added.filter((node) => !node.removed).slice(0, 1));
    const changes = (
      [
        [newComponents, 'components and variants added'],
        [added.length, 'screens added'],
        [removed, 'old screens removed'],
        [updated, 'parts of screens updated'],
        [shortcuts, 'shortcuts updated'],
        [hoverEffects, 'hover effects added'],
        [scrolling, 'screens now scroll'],
        [resized, 'screens now fit a browser window'],
        [spaced, 'dashboards got space at the end'],
        [centred, 'messages centred'],
        [headers, 'table headers made clearer'],
        [darkened, 'popups got the dark layer'],
      ] as const
    ).filter(([count]) => count > 0);
    figma.closePlugin(`Done: ${changes.map(([count, what]) => `${count} ${what}, `).join('')}${connections}${problem}`);
    return;
  }
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  if (figma.currentPage.children.length > 0 || collections.length > 0 || figma.root.children.length > 1) {
    figma.closePlugin('This file is not empty. Create a new design file and run the plugin there.');
    return;
  }
  figma.notify('Building the design system. This can take a minute.');

  createVariables();
  await createTextStyles();

  // Figma's free plan allows three pages in a file.
  const foundations = figma.currentPage;
  foundations.name = 'Foundations';
  createFoundations();

  const components = figma.createPage();
  components.name = 'Components';
  await figma.setCurrentPageAsync(components);
  const all = createComponents();
  documentPage('Components', 'Change a component here and every screen follows. In a screen, select a component to change its texts and variants in the right panel.',
    all.map((node) => section(node.name, node.description, node)));
  const hoverEffects = await addHoverEffects(componentSets(components));
  await finishPending();

  const screens = figma.createPage();
  screens.name = 'Screens';
  await figma.setCurrentPageAsync(screens);
  // Shown around a screen in Present mode. A little lighter than the console, so the edges of tablets and phones are clear.
  screens.prototypeBackgrounds = [figma.util.solidPaint('#2A323C')];
  const created = await createScreens();
  await finishPending();
  const connections = await connect(screens);

  figma.viewport.scrollAndZoomIntoView(created.slice(0, 4));
  figma.closePlugin(`Done: ${all.length} components and ${created.filter((node) => !isPopup(node.name)).length} screens, ${hoverEffects} hover effects, ${connections}`);
}

run().catch((error: unknown) => {
  console.error(error);
  figma.closePlugin(`The plugin stopped: ${error instanceof Error ? error.message : String(error)}`);
});
