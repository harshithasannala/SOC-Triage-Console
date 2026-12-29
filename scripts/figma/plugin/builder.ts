/** Small helpers over the Figma API: variables, text styles, auto layout frames and components. */
import { darkColors, fontSizes, radii, spacing, type ColorName } from '../../../src/design/tokens';

export type SpaceName = keyof typeof spacing;
export type RadiusName = keyof typeof radii;
type Size = 'hug' | 'fill' | number;
type Space = SpaceName | 0;

const toPixels = (value: string) => (value.endsWith('rem') ? parseFloat(value) * 16 : parseFloat(value));

const TEXT_STYLES = {
  Figure: { size: toPixels(fontSizes.figure), weight: 'SemiBold', line: 130 },
  Title: { size: toPixels(fontSizes.title), weight: 'SemiBold', line: 130 },
  Heading: { size: toPixels(fontSizes.large), weight: 'SemiBold', line: 150 },
  Body: { size: toPixels(fontSizes.body), weight: 'Regular', line: 150 },
  'Body medium': { size: toPixels(fontSizes.body), weight: 'Medium', line: 150 },
  'Body bold': { size: toPixels(fontSizes.body), weight: 'SemiBold', line: 150 },
  Small: { size: toPixels(fontSizes.small), weight: 'Regular', line: 150 },
  'Small medium': { size: toPixels(fontSizes.small), weight: 'Medium', line: 150 },
  'Small bold': { size: toPixels(fontSizes.small), weight: 'SemiBold', line: 150 },
  Caption: { size: 12, weight: 'Regular', line: 150 },
  Code: { size: toPixels(fontSizes.small), weight: 'Regular', line: 150, mono: true },
  Key: { size: 12, weight: 'Regular', line: 150, mono: true },
} as const;
type TextStyleName = keyof typeof TEXT_STYLES;
export const textStyleNames = Object.keys(TEXT_STYLES) as TextStyleName[];

const colorVariables = new Map<string, Variable>();
const spaceVariables = new Map<string, Variable>();
const radiusVariables = new Map<string, Variable>();
const styles = new Map<TextStyleName, TextStyle>();
/** Sizes wait here until a layer has a parent, because "fill" only works inside auto layout. */
const sizes = new Map<string, { w?: Size; h?: Size }>();
let pending: Promise<void>[] = [];

/** Figma applies styles in the background. Call this before the plugin closes. */
export async function finishPending() {
  await Promise.all(pending);
  pending = [];
}

function toRgb(hex: string): RGB {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  return { r, g, b };
}

export function paint(name: ColorName): SolidPaint {
  const solid: SolidPaint = { type: 'SOLID', color: toRgb(darkColors[name]) };
  return figma.variables.setBoundVariableForPaint(solid, 'color', colorVariables.get(name)!);
}

export function createVariables() {
  const colors = figma.variables.createVariableCollection('Colour');
  colors.renameMode(colors.modes[0].modeId, 'Dark');
  for (const [name, hex] of Object.entries(darkColors)) {
    const variable = figma.variables.createVariable(name, colors, 'COLOR');
    variable.setValueForMode(colors.modes[0].modeId, toRgb(hex));
    variable.setVariableCodeSyntax('WEB', `var(--color-${name})`);
    colorVariables.set(name, variable);
  }
  const sizing = figma.variables.createVariableCollection('Size');
  const addNumbers = (group: string, values: Record<string, string>, target: Map<string, Variable>) => {
    for (const [name, value] of Object.entries(values)) {
      const variable = figma.variables.createVariable(`${group}/${name}`, sizing, 'FLOAT');
      variable.setValueForMode(sizing.modes[0].modeId, toPixels(value));
      variable.setVariableCodeSyntax('WEB', `var(--${group}-${name})`);
      target.set(name, variable);
    }
  };
  addNumbers('space', spacing, spaceVariables);
  addNumbers('radius', radii, radiusVariables);
}

/** Loads IBM Plex, or Inter where IBM Plex is missing. Style names differ between fonts ("SemiBold", "Semi Bold"). */
async function loadFont(families: string[], weight: string): Promise<FontName> {
  const fonts = await figma.listAvailableFontsAsync();
  for (const family of families) {
    const match = fonts.find(
      ({ fontName }) => fontName.family === family && fontName.style.replace(/\s/g, '').toLowerCase() === weight.toLowerCase(),
    );
    if (match) {
      await figma.loadFontAsync(match.fontName);
      return match.fontName;
    }
  }
  throw new Error(`Figma does not offer any of these fonts: ${families.join(', ')} (${weight}).`);
}

export async function createTextStyles() {
  for (const name of textStyleNames) {
    const definition = TEXT_STYLES[name];
    const families = 'mono' in definition ? ['IBM Plex Mono', 'Roboto Mono', 'Inter'] : ['IBM Plex Sans', 'Inter'];
    const style = figma.createTextStyle();
    style.fontName = await loadFont(families, definition.weight);
    style.name = name;
    style.fontSize = definition.size;
    style.lineHeight = { unit: 'PERCENT', value: definition.line };
    styles.set(name, style);
  }
}

/** Finds the variables, text styles and components of a file that this plugin built earlier. */
export async function loadExisting(page: PageNode) {
  for (const variable of await figma.variables.getLocalVariablesAsync()) {
    const [group, name] = variable.name.split('/');
    const target = group === 'space' ? spaceVariables : group === 'radius' ? radiusVariables : colorVariables;
    target.set(name ?? group, variable);
  }
  for (const style of await figma.getLocalTextStylesAsync()) {
    if (!textStyleNames.includes(style.name as TextStyleName)) continue;
    await figma.loadFontAsync(style.fontName);
    styles.set(style.name as TextStyleName, style);
  }
  await page.loadAsync();
  const components = page.findAll(
    (node) => node.type === 'COMPONENT_SET' || (node.type === 'COMPONENT' && node.parent?.type !== 'COMPONENT_SET'),
  ) as (ComponentSetNode | ComponentNode)[];
  for (const node of components) {
    const firstVariant = node.type === 'COMPONENT' ? node : (node.children[0] as ComponentNode);
    // Full names look like "Label#12:0". Names of variants have no number.
    const properties = Object.keys(node.componentPropertyDefinitions).map((id): [string, string] => [id.split('#')[0], id]);
    definitions.set(node.name, { firstVariant, properties: new Map(properties) });
  }
  const missing = [
    ...Object.keys(darkColors).filter((name) => !colorVariables.has(name)),
    ...Object.keys(spacing).filter((name) => !spaceVariables.has(name)),
    ...Object.keys(radii).filter((name) => !radiusVariables.has(name)),
    ...textStyleNames.filter((name) => !styles.has(name)),
  ];
  if (missing.length > 0) throw new Error(`These variables or styles were renamed or deleted: ${missing.join(', ')}.`);
}

interface LayoutOptions {
  dir?: 'row' | 'column';
  gap?: Space;
  /** All sides, or [top and bottom, left and right]. */
  pad?: Space | readonly [Space, Space];
  fill?: ColorName;
  stroke?: ColorName;
  /** Limits the stroke to some sides. */
  sides?: ('top' | 'right' | 'bottom' | 'left')[];
  strokeWeight?: number;
  dashed?: boolean;
  radius?: RadiusName;
  align?: 'start' | 'center' | 'end';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
  w?: Size;
  h?: Size;
}

const ALIGN = { start: 'MIN', center: 'CENTER', end: 'MAX', between: 'SPACE_BETWEEN' } as const;

function setSpace(node: FrameNode | ComponentNode | ComponentSetNode, field: VariableBindableNodeField, space: Space) {
  if (space !== 0) node.setBoundVariable(field, spaceVariables.get(space)!);
}

function applySize(node: SceneNode, w?: Size, h?: Size) {
  if (!('layoutSizingHorizontal' in node) || !('resize' in node)) return;
  if (typeof w === 'number' || typeof h === 'number') {
    // resize() fixes both sides, so a side that hugs its content is set again afterwards.
    const { layoutSizingHorizontal, layoutSizingVertical } = node;
    node.resize(typeof w === 'number' ? w : Math.max(1, node.width), typeof h === 'number' ? h : Math.max(1, node.height));
    if (typeof w !== 'number') node.layoutSizingHorizontal = layoutSizingHorizontal;
    if (typeof h !== 'number') node.layoutSizingVertical = layoutSizingVertical;
  }
  if (w === 'fill') {
    if (node.type === 'TEXT') node.textAutoResize = 'HEIGHT';
    node.layoutSizingHorizontal = 'FILL';
  }
  if (h === 'fill') node.layoutSizingVertical = 'FILL';
}

function append(parent: FrameNode | ComponentNode, ...children: SceneNode[]) {
  for (const child of children) {
    parent.appendChild(child);
    const size = sizes.get(child.id);
    if (size) applySize(child, size.w === 'fill' ? 'fill' : undefined, size.h === 'fill' ? 'fill' : undefined);
  }
}

function layOut<T extends FrameNode | ComponentNode>(node: T, name: string, options: LayoutOptions, children: SceneNode[]): T {
  const { dir = 'row', gap = 0, pad = 0, align = 'start', justify = 'start', w = 'hug', h = 'hug' } = options;
  const [vertical, horizontal] = typeof pad === 'object' ? pad : [pad, pad];
  node.name = name;
  node.layoutMode = dir === 'row' ? 'HORIZONTAL' : 'VERTICAL';
  if (options.wrap) {
    node.layoutWrap = 'WRAP';
    setSpace(node, 'counterAxisSpacing', gap);
  }
  node.layoutSizingHorizontal = w === 'hug' ? 'HUG' : 'FIXED';
  node.layoutSizingVertical = h === 'hug' ? 'HUG' : 'FIXED';
  node.primaryAxisAlignItems = ALIGN[justify];
  node.counterAxisAlignItems = ALIGN[align];
  if (justify !== 'between') setSpace(node, 'itemSpacing', gap);
  setSpace(node, 'paddingTop', vertical);
  setSpace(node, 'paddingBottom', vertical);
  setSpace(node, 'paddingLeft', horizontal);
  setSpace(node, 'paddingRight', horizontal);
  node.fills = options.fill ? [paint(options.fill)] : [];
  node.clipsContent = false;
  if (options.stroke) {
    node.strokes = [paint(options.stroke)];
    node.strokeAlign = 'INSIDE';
    const weight = options.strokeWeight ?? 1;
    const { sides } = options;
    node.strokeTopWeight = !sides || sides.includes('top') ? weight : 0;
    node.strokeRightWeight = !sides || sides.includes('right') ? weight : 0;
    node.strokeBottomWeight = !sides || sides.includes('bottom') ? weight : 0;
    node.strokeLeftWeight = !sides || sides.includes('left') ? weight : 0;
    if (options.dashed) node.dashPattern = [3, 3];
  }
  if (options.radius) {
    const variable = radiusVariables.get(options.radius)!;
    for (const corner of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] as const) {
      node.setBoundVariable(corner, variable);
    }
  }
  sizes.set(node.id, { w, h });
  applySize(node, typeof w === 'number' ? w : undefined, typeof h === 'number' ? h : undefined);
  append(node, ...children);
  return node;
}

export const frame = (name: string, options: LayoutOptions, ...children: SceneNode[]) =>
  layOut(figma.createFrame(), name, options, children);

export const component = (name: string, options: LayoutOptions, ...children: SceneNode[]) =>
  layOut(figma.createComponent(), name, options, children);

/** Changes the text style and the colour of a text that is already in the file. */
export function restyle(node: TextNode, style: TextStyleName, color: ColorName) {
  const definition = styles.get(style)!;
  node.fontName = definition.fontName;
  node.fontSize = definition.fontSize;
  node.lineHeight = definition.lineHeight;
  node.fills = [paint(color)];
  pending.push(node.setTextStyleIdAsync(definition.id));
}

export function text(
  characters: string,
  style: TextStyleName = 'Body',
  color: ColorName = 'text',
  options: { name?: string; w?: Size; underline?: boolean; align?: 'CENTER' | 'RIGHT' } = {},
): TextNode {
  const node = figma.createText();
  const definition = styles.get(style)!;
  node.fontName = definition.fontName;
  node.fontSize = definition.fontSize;
  node.lineHeight = definition.lineHeight;
  node.characters = characters;
  node.fills = [paint(color)];
  if (options.underline) node.textDecoration = 'UNDERLINE';
  if (options.align) node.textAlignHorizontal = options.align;
  node.name = options.name ?? characters.slice(0, 40);
  sizes.set(node.id, { w: options.w });
  if (typeof options.w === 'number') {
    node.resize(options.w, node.height);
    node.textAutoResize = 'HEIGHT';
  }
  pending.push(node.setTextStyleIdAsync(definition.id));
  return node;
}

/** Draws an icon from SVG shapes and connects its colours to a variable. */
export function icon(name: string, width: number, height: number, shapes: string, color: ColorName): FrameNode {
  const node = figma.createNodeFromSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${shapes.replace(/ink/g, darkColors[color])}</svg>`,
  );
  node.name = name;
  for (const shape of node.findAll((child) => child.type !== 'FRAME' && child.type !== 'GROUP')) {
    if ('fills' in shape && Array.isArray(shape.fills) && shape.fills.length > 0) shape.fills = [paint(color)];
    if ('strokes' in shape && shape.strokes.length > 0) shape.strokes = [paint(color)];
  }
  return node;
}

interface TextProperty {
  /** Name shown in Figma's right panel. It is also the name of the layer it controls. */
  name: string;
  value: string;
}

interface Definition {
  firstVariant: ComponentNode;
  /** Figma adds a number to property names, so the full names are kept here. */
  properties: Map<string, string>;
}

const definitions = new Map<string, Definition>();

/** Finds layers without going into nested components, whose layers belong to someone else. */
function findOwnLayers(node: ChildrenMixin, name: string): SceneNode[] {
  return node.children.flatMap((child) => [
    ...(child.name === name ? [child] : []),
    ...('children' in child && child.type !== 'INSTANCE' ? findOwnLayers(child, name) : []),
  ]);
}

function connectProperty(node: ChildrenMixin, layer: string, field: 'characters' | 'visible', property: string) {
  for (const child of findOwnLayers(node, layer)) {
    child.componentPropertyReferences = { ...child.componentPropertyReferences, [field]: property };
  }
}

/** Adds a variant to a component that is already in the file, with the same texts and toggles as the others. */
export function addVariant(set: ComponentSetNode, variant: ComponentNode) {
  set.appendChild(variant);
  for (const [id, { type, defaultValue }] of Object.entries(set.componentPropertyDefinitions)) {
    const property = id.split('#')[0];
    if (type === 'TEXT') {
      for (const layer of findOwnLayers(variant, property)) if (layer.type === 'TEXT') layer.characters = String(defaultValue);
      connectProperty(variant, property, 'characters', id);
    }
    if (type === 'BOOLEAN') {
      const layer = property.replace(/^Show (.)/, (_, first: string) => first.toUpperCase());
      connectProperty(variant, layer, 'visible', id);
    }
  }
}

/**
 * Registers a component. With several variants, name each one "Property=Value, Property=Value".
 * Text properties change the layer with the same name. Toggles show or hide it.
 */
export function define(
  name: string,
  description: string,
  variants: ComponentNode[],
  options: { texts?: TextProperty[]; toggles?: string[]; dir?: 'row' | 'column'; wrapAt?: number } = {},
): ComponentNode | ComponentSetNode {
  let node: ComponentNode | ComponentSetNode = variants[0];
  if (variants.length > 1) {
    node = figma.combineAsVariants(variants, figma.currentPage);
    node.layoutMode = options.dir === 'column' ? 'VERTICAL' : 'HORIZONTAL';
    node.layoutSizingHorizontal = 'HUG';
    node.layoutSizingVertical = 'HUG';
    for (const field of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const) {
      setSpace(node, field, '4');
    }
    if (options.wrapAt) {
      node.layoutWrap = 'WRAP';
      setSpace(node, 'counterAxisSpacing', '4');
      node.layoutSizingHorizontal = 'FIXED';
      node.resize(options.wrapAt, node.height);
      node.layoutSizingVertical = 'HUG';
    }
    node.fills = [paint('surface')];
    node.strokes = [paint('border-subtle')];
    node.setBoundVariable('topLeftRadius', radiusVariables.get('medium')!);
    node.setBoundVariable('topRightRadius', radiusVariables.get('medium')!);
    node.setBoundVariable('bottomLeftRadius', radiusVariables.get('medium')!);
    node.setBoundVariable('bottomRightRadius', radiusVariables.get('medium')!);
  }
  node.name = name;
  node.description = description;

  const properties = new Map<string, string>();
  const connect = (layer: string, field: 'characters' | 'visible', property: string) => connectProperty(node, layer, field, property);
  for (const { name: property, value } of options.texts ?? []) {
    const id = node.addComponentProperty(property, 'TEXT', value);
    properties.set(property, id);
    for (const layer of findOwnLayers(node, property)) if (layer.type === 'TEXT') layer.characters = value;
    connect(property, 'characters', id);
  }
  for (const layer of options.toggles ?? []) {
    const id = node.addComponentProperty(`Show ${layer.toLowerCase()}`, 'BOOLEAN', true);
    properties.set(`Show ${layer.toLowerCase()}`, id);
    connect(layer, 'visible', id);
  }
  definitions.set(name, { firstVariant: variants[0], properties });
  return node;
}

/** Places a component. Values can be variant names, texts or toggles. */
export function use(name: string, values: Record<string, string | boolean> = {}, size: { w?: Size; h?: Size } = {}): InstanceNode {
  const definition = definitions.get(name);
  if (!definition) throw new Error(`The component "${name}" was renamed or deleted.`);
  const instance = definition.firstVariant.createInstance();
  instance.name = name;
  setValues(instance, name, values);
  sizes.set(instance.id, size);
  applySize(instance, typeof size.w === 'number' ? size.w : undefined, typeof size.h === 'number' ? size.h : undefined);
  return instance;
}

function setValues(instance: InstanceNode, name: string, values: Record<string, string | boolean>) {
  const { properties } = definitions.get(name)!;
  if (Object.keys(values).length === 0) return;
  instance.setProperties(
    Object.fromEntries(Object.entries(values).map(([property, value]) => [properties.get(property) ?? property, value])),
  );
}

/** Changes a component that sits inside another one, such as the severity badge in a table row. */
export function setNested(parent: InstanceNode, name: string, values: Record<string, string | boolean>) {
  const nested = parent.findOne((child) => child.type === 'INSTANCE' && child.name === name);
  if (nested?.type === 'INSTANCE') setValues(nested, name, values);
}

export function setTextColor(parent: InstanceNode, layer: string, color: ColorName, options: { underline?: boolean } = {}) {
  const node = parent.findOne((child) => child.type === 'TEXT' && child.name === layer);
  if (node?.type !== 'TEXT') return;
  node.fills = [paint(color)];
  if (options.underline) node.textDecoration = 'UNDERLINE';
}

export function hideNested(parent: InstanceNode, name: string) {
  const nested = parent.findOne((child) => child.name === name);
  if (nested) nested.visible = false;
}
