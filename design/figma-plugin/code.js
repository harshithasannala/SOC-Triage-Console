"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // src/design/contrast.ts
  function contrastRatio(first, second) {
    const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
  }
  function luminance(hex) {
    const [red, green, blue] = [1, 3, 5].map((start) => {
      const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  // src/design/tokens.ts
  var darkColors = {
    canvas: "#0f1418",
    surface: "#161d23",
    raised: "#1f2830",
    hover: "#26323b",
    "border-subtle": "#2c3842",
    "border-control": "#70818f",
    text: "#e3e9ed",
    "text-secondary": "#b3bfc8",
    "text-muted": "#94a3af",
    accent: "#62cbb8",
    "accent-hover": "#82d9c9",
    "accent-tint": "#17352f",
    "on-accent": "#0b1f1b",
    focus: "#f2f6f8",
    success: "#86d39c",
    "success-tint": "#18301f",
    danger: "#ff9990",
    "danger-hover": "#ffb3ac",
    "danger-tint": "#3b1f1f",
    "on-danger": "#2a0d0b",
    warning: "#edc95f",
    "warning-tint": "#332c17",
    critical: "#ff9990",
    "critical-tint": "#43201f",
    high: "#ffb076",
    "high-tint": "#3a2819",
    medium: "#edd06f",
    "medium-tint": "#322d18",
    low: "#90c0f3",
    "low-tint": "#1b2d40",
    info: "#b3bfc8",
    "info-tint": "#28323a",
    "status-new": "#53ecae",
    "status-progress": "#f2a864",
    "status-closed": "#85c5f6",
    "response-overdue": "#ff7886",
    "response-soon": "#f2a864",
    "response-taken": "#6ddaeb",
    "response-done": "#a88af2"
  };
  var fontSizes = {
    small: "0.8125rem",
    body: "0.875rem",
    large: "1rem",
    title: "1.375rem",
    figure: "1.875rem"
  };
  var spacing = {
    "1": "0.25rem",
    "2": "0.5rem",
    "3": "0.75rem",
    "4": "1rem",
    "5": "1.5rem",
    "6": "2rem"
  };
  var radii = { small: "4px", medium: "6px" };
  var durations = { quick: "120ms", gentle: "200ms" };
  var SURFACES = ["canvas", "surface", "raised", "hover"];
  var TEXT = 4.5;
  var GRAPHIC = 3;
  var contrastRules = [
    { foreground: "text", backgrounds: [...SURFACES, "accent-tint", "danger-tint", "warning-tint", "success-tint"], minimum: TEXT },
    { foreground: "text-secondary", backgrounds: SURFACES, minimum: TEXT },
    { foreground: "text-muted", backgrounds: SURFACES, minimum: TEXT },
    { foreground: "accent", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "on-accent", backgrounds: ["accent", "accent-hover"], minimum: TEXT },
    { foreground: "on-danger", backgrounds: ["danger", "danger-hover"], minimum: TEXT },
    { foreground: "danger", backgrounds: [...SURFACES, "danger-tint"], minimum: TEXT },
    { foreground: "warning", backgrounds: [...SURFACES, "warning-tint"], minimum: TEXT },
    { foreground: "success", backgrounds: [...SURFACES, "success-tint"], minimum: TEXT },
    { foreground: "critical", backgrounds: [...SURFACES, "critical-tint"], minimum: TEXT },
    { foreground: "high", backgrounds: [...SURFACES, "high-tint"], minimum: TEXT },
    { foreground: "medium", backgrounds: [...SURFACES, "medium-tint"], minimum: TEXT },
    { foreground: "low", backgrounds: [...SURFACES, "low-tint"], minimum: TEXT },
    { foreground: "info", backgrounds: [...SURFACES, "info-tint"], minimum: TEXT },
    { foreground: "status-new", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "status-progress", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "status-closed", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "response-overdue", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "response-soon", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "response-taken", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "response-done", backgrounds: [...SURFACES, "accent-tint"], minimum: TEXT },
    { foreground: "border-control", backgrounds: SURFACES, minimum: GRAPHIC },
    { foreground: "focus", backgrounds: [...SURFACES, "accent-tint"], minimum: GRAPHIC }
  ];

  // scripts/figma/plugin/builder.ts
  var toPixels = (value) => value.endsWith("rem") ? parseFloat(value) * 16 : parseFloat(value);
  var TEXT_STYLES = {
    Figure: { size: toPixels(fontSizes.figure), weight: "SemiBold", line: 130 },
    Title: { size: toPixels(fontSizes.title), weight: "SemiBold", line: 130 },
    Heading: { size: toPixels(fontSizes.large), weight: "SemiBold", line: 150 },
    Body: { size: toPixels(fontSizes.body), weight: "Regular", line: 150 },
    "Body medium": { size: toPixels(fontSizes.body), weight: "Medium", line: 150 },
    "Body bold": { size: toPixels(fontSizes.body), weight: "SemiBold", line: 150 },
    Small: { size: toPixels(fontSizes.small), weight: "Regular", line: 150 },
    "Small medium": { size: toPixels(fontSizes.small), weight: "Medium", line: 150 },
    "Small bold": { size: toPixels(fontSizes.small), weight: "SemiBold", line: 150 },
    Caption: { size: 12, weight: "Regular", line: 150 },
    Code: { size: toPixels(fontSizes.small), weight: "Regular", line: 150, mono: true },
    Key: { size: 12, weight: "Regular", line: 150, mono: true }
  };
  var textStyleNames = Object.keys(TEXT_STYLES);
  var colorVariables = /* @__PURE__ */ new Map();
  var spaceVariables = /* @__PURE__ */ new Map();
  var radiusVariables = /* @__PURE__ */ new Map();
  var styles = /* @__PURE__ */ new Map();
  var sizes = /* @__PURE__ */ new Map();
  var pending = [];
  async function finishPending() {
    await Promise.all(pending);
    pending = [];
  }
  function toRgb(hex) {
    const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
    return { r, g, b };
  }
  function paint(name) {
    const solid = { type: "SOLID", color: toRgb(darkColors[name]) };
    return figma.variables.setBoundVariableForPaint(solid, "color", colorVariables.get(name));
  }
  function createVariables() {
    const colors = figma.variables.createVariableCollection("Colour");
    colors.renameMode(colors.modes[0].modeId, "Dark");
    for (const [name, hex] of Object.entries(darkColors)) {
      const variable = figma.variables.createVariable(name, colors, "COLOR");
      variable.setValueForMode(colors.modes[0].modeId, toRgb(hex));
      variable.setVariableCodeSyntax("WEB", `var(--color-${name})`);
      colorVariables.set(name, variable);
    }
    const sizing = figma.variables.createVariableCollection("Size");
    const addNumbers = (group, values, target) => {
      for (const [name, value] of Object.entries(values)) {
        const variable = figma.variables.createVariable(`${group}/${name}`, sizing, "FLOAT");
        variable.setValueForMode(sizing.modes[0].modeId, toPixels(value));
        variable.setVariableCodeSyntax("WEB", `var(--${group}-${name})`);
        target.set(name, variable);
      }
    };
    addNumbers("space", spacing, spaceVariables);
    addNumbers("radius", radii, radiusVariables);
  }
  async function loadFont(families, weight) {
    const fonts = await figma.listAvailableFontsAsync();
    for (const family of families) {
      const match = fonts.find(
        ({ fontName }) => fontName.family === family && fontName.style.replace(/\s/g, "").toLowerCase() === weight.toLowerCase()
      );
      if (match) {
        await figma.loadFontAsync(match.fontName);
        return match.fontName;
      }
    }
    throw new Error(`Figma does not offer any of these fonts: ${families.join(", ")} (${weight}).`);
  }
  async function createTextStyles() {
    for (const name of textStyleNames) {
      const definition = TEXT_STYLES[name];
      const families = "mono" in definition ? ["IBM Plex Mono", "Roboto Mono", "Inter"] : ["IBM Plex Sans", "Inter"];
      const style = figma.createTextStyle();
      style.fontName = await loadFont(families, definition.weight);
      style.name = name;
      style.fontSize = definition.size;
      style.lineHeight = { unit: "PERCENT", value: definition.line };
      styles.set(name, style);
    }
  }
  async function loadExisting(page) {
    for (const variable of await figma.variables.getLocalVariablesAsync()) {
      const [group, name] = variable.name.split("/");
      const target = group === "space" ? spaceVariables : group === "radius" ? radiusVariables : colorVariables;
      target.set(name != null ? name : group, variable);
    }
    for (const style of await figma.getLocalTextStylesAsync()) {
      if (!textStyleNames.includes(style.name)) continue;
      await figma.loadFontAsync(style.fontName);
      styles.set(style.name, style);
    }
    await page.loadAsync();
    const components = page.findAll(
      (node) => {
        var _a;
        return node.type === "COMPONENT_SET" || node.type === "COMPONENT" && ((_a = node.parent) == null ? void 0 : _a.type) !== "COMPONENT_SET";
      }
    );
    for (const node of components) {
      const firstVariant = node.type === "COMPONENT" ? node : node.children[0];
      const properties = Object.keys(node.componentPropertyDefinitions).map((id) => [id.split("#")[0], id]);
      definitions.set(node.name, { firstVariant, properties: new Map(properties) });
    }
    const missing = [
      ...Object.keys(darkColors).filter((name) => !colorVariables.has(name)),
      ...Object.keys(spacing).filter((name) => !spaceVariables.has(name)),
      ...Object.keys(radii).filter((name) => !radiusVariables.has(name)),
      ...textStyleNames.filter((name) => !styles.has(name))
    ];
    if (missing.length > 0) throw new Error(`These variables or styles were renamed or deleted: ${missing.join(", ")}.`);
  }
  var ALIGN = { start: "MIN", center: "CENTER", end: "MAX", between: "SPACE_BETWEEN" };
  function setSpace(node, field, space) {
    if (space !== 0) node.setBoundVariable(field, spaceVariables.get(space));
  }
  function applySize(node, w, h) {
    if (!("layoutSizingHorizontal" in node) || !("resize" in node)) return;
    if (typeof w === "number" || typeof h === "number") {
      const { layoutSizingHorizontal, layoutSizingVertical } = node;
      node.resize(typeof w === "number" ? w : Math.max(1, node.width), typeof h === "number" ? h : Math.max(1, node.height));
      if (typeof w !== "number") node.layoutSizingHorizontal = layoutSizingHorizontal;
      if (typeof h !== "number") node.layoutSizingVertical = layoutSizingVertical;
    }
    if (w === "fill") {
      if (node.type === "TEXT") node.textAutoResize = "HEIGHT";
      node.layoutSizingHorizontal = "FILL";
    }
    if (h === "fill") node.layoutSizingVertical = "FILL";
  }
  function append(parent, ...children) {
    for (const child of children) {
      parent.appendChild(child);
      const size = sizes.get(child.id);
      if (size) applySize(child, size.w === "fill" ? "fill" : void 0, size.h === "fill" ? "fill" : void 0);
    }
  }
  function layOut(node, name, options, children) {
    var _a;
    const { dir = "row", gap = 0, pad = 0, align = "start", justify = "start", w = "hug", h = "hug" } = options;
    const [vertical, horizontal] = typeof pad === "object" ? pad : [pad, pad];
    node.name = name;
    node.layoutMode = dir === "row" ? "HORIZONTAL" : "VERTICAL";
    if (options.wrap) {
      node.layoutWrap = "WRAP";
      setSpace(node, "counterAxisSpacing", gap);
    }
    node.layoutSizingHorizontal = w === "hug" ? "HUG" : "FIXED";
    node.layoutSizingVertical = h === "hug" ? "HUG" : "FIXED";
    node.primaryAxisAlignItems = ALIGN[justify];
    node.counterAxisAlignItems = ALIGN[align];
    if (justify !== "between") setSpace(node, "itemSpacing", gap);
    setSpace(node, "paddingTop", vertical);
    setSpace(node, "paddingBottom", vertical);
    setSpace(node, "paddingLeft", horizontal);
    setSpace(node, "paddingRight", horizontal);
    node.fills = options.fill ? [paint(options.fill)] : [];
    node.clipsContent = false;
    if (options.stroke) {
      node.strokes = [paint(options.stroke)];
      node.strokeAlign = "INSIDE";
      const weight = (_a = options.strokeWeight) != null ? _a : 1;
      const { sides } = options;
      node.strokeTopWeight = !sides || sides.includes("top") ? weight : 0;
      node.strokeRightWeight = !sides || sides.includes("right") ? weight : 0;
      node.strokeBottomWeight = !sides || sides.includes("bottom") ? weight : 0;
      node.strokeLeftWeight = !sides || sides.includes("left") ? weight : 0;
      if (options.dashed) node.dashPattern = [3, 3];
    }
    if (options.radius) {
      const variable = radiusVariables.get(options.radius);
      for (const corner of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) {
        node.setBoundVariable(corner, variable);
      }
    }
    sizes.set(node.id, { w, h });
    applySize(node, typeof w === "number" ? w : void 0, typeof h === "number" ? h : void 0);
    append(node, ...children);
    return node;
  }
  var frame = (name, options, ...children) => layOut(figma.createFrame(), name, options, children);
  var component = (name, options, ...children) => layOut(figma.createComponent(), name, options, children);
  function restyle(node, style, color) {
    const definition = styles.get(style);
    node.fontName = definition.fontName;
    node.fontSize = definition.fontSize;
    node.lineHeight = definition.lineHeight;
    node.fills = [paint(color)];
    pending.push(node.setTextStyleIdAsync(definition.id));
  }
  function text(characters, style = "Body", color = "text", options = {}) {
    var _a;
    const node = figma.createText();
    const definition = styles.get(style);
    node.fontName = definition.fontName;
    node.fontSize = definition.fontSize;
    node.lineHeight = definition.lineHeight;
    node.characters = characters;
    node.fills = [paint(color)];
    if (options.underline) node.textDecoration = "UNDERLINE";
    if (options.align) node.textAlignHorizontal = options.align;
    node.name = (_a = options.name) != null ? _a : characters.slice(0, 40);
    sizes.set(node.id, { w: options.w });
    if (typeof options.w === "number") {
      node.resize(options.w, node.height);
      node.textAutoResize = "HEIGHT";
    }
    pending.push(node.setTextStyleIdAsync(definition.id));
    return node;
  }
  function icon(name, width, height, shapes, color) {
    const node = figma.createNodeFromSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${shapes.replace(/ink/g, darkColors[color])}</svg>`
    );
    node.name = name;
    for (const shape of node.findAll((child) => child.type !== "FRAME" && child.type !== "GROUP")) {
      if ("fills" in shape && Array.isArray(shape.fills) && shape.fills.length > 0) shape.fills = [paint(color)];
      if ("strokes" in shape && shape.strokes.length > 0) shape.strokes = [paint(color)];
    }
    return node;
  }
  var definitions = /* @__PURE__ */ new Map();
  function findOwnLayers(node, name) {
    return node.children.flatMap((child) => [
      ...child.name === name ? [child] : [],
      ..."children" in child && child.type !== "INSTANCE" ? findOwnLayers(child, name) : []
    ]);
  }
  function connectProperty(node, layer, field, property) {
    for (const child of findOwnLayers(node, layer)) {
      child.componentPropertyReferences = __spreadProps(__spreadValues({}, child.componentPropertyReferences), { [field]: property });
    }
  }
  function addVariant(set, variant) {
    set.appendChild(variant);
    for (const [id, { type, defaultValue }] of Object.entries(set.componentPropertyDefinitions)) {
      const property = id.split("#")[0];
      if (type === "TEXT") {
        for (const layer of findOwnLayers(variant, property)) if (layer.type === "TEXT") layer.characters = String(defaultValue);
        connectProperty(variant, property, "characters", id);
      }
      if (type === "BOOLEAN") {
        const layer = property.replace(/^Show (.)/, (_, first) => first.toUpperCase());
        connectProperty(variant, layer, "visible", id);
      }
    }
  }
  function define(name, description, variants, options = {}) {
    var _a, _b;
    let node = variants[0];
    if (variants.length > 1) {
      node = figma.combineAsVariants(variants, figma.currentPage);
      node.layoutMode = options.dir === "column" ? "VERTICAL" : "HORIZONTAL";
      node.layoutSizingHorizontal = "HUG";
      node.layoutSizingVertical = "HUG";
      for (const field of ["itemSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]) {
        setSpace(node, field, "4");
      }
      if (options.wrapAt) {
        node.layoutWrap = "WRAP";
        setSpace(node, "counterAxisSpacing", "4");
        node.layoutSizingHorizontal = "FIXED";
        node.resize(options.wrapAt, node.height);
        node.layoutSizingVertical = "HUG";
      }
      node.fills = [paint("surface")];
      node.strokes = [paint("border-subtle")];
      node.setBoundVariable("topLeftRadius", radiusVariables.get("medium"));
      node.setBoundVariable("topRightRadius", radiusVariables.get("medium"));
      node.setBoundVariable("bottomLeftRadius", radiusVariables.get("medium"));
      node.setBoundVariable("bottomRightRadius", radiusVariables.get("medium"));
    }
    node.name = name;
    node.description = description;
    const properties = /* @__PURE__ */ new Map();
    const connect2 = (layer, field, property) => connectProperty(node, layer, field, property);
    for (const { name: property, value } of (_a = options.texts) != null ? _a : []) {
      const id = node.addComponentProperty(property, "TEXT", value);
      properties.set(property, id);
      for (const layer of findOwnLayers(node, property)) if (layer.type === "TEXT") layer.characters = value;
      connect2(property, "characters", id);
    }
    for (const layer of (_b = options.toggles) != null ? _b : []) {
      const id = node.addComponentProperty(`Show ${layer.toLowerCase()}`, "BOOLEAN", true);
      properties.set(`Show ${layer.toLowerCase()}`, id);
      connect2(layer, "visible", id);
    }
    definitions.set(name, { firstVariant: variants[0], properties });
    return node;
  }
  function use(name, values = {}, size = {}) {
    const definition = definitions.get(name);
    if (!definition) throw new Error(`The component "${name}" was renamed or deleted.`);
    const instance = definition.firstVariant.createInstance();
    instance.name = name;
    setValues(instance, name, values);
    sizes.set(instance.id, size);
    applySize(instance, typeof size.w === "number" ? size.w : void 0, typeof size.h === "number" ? size.h : void 0);
    return instance;
  }
  function setValues(instance, name, values) {
    const { properties } = definitions.get(name);
    if (Object.keys(values).length === 0) return;
    instance.setProperties(
      Object.fromEntries(Object.entries(values).map(([property, value]) => {
        var _a;
        return [(_a = properties.get(property)) != null ? _a : property, value];
      }))
    );
  }
  function setNested(parent, name, values) {
    const nested = parent.findOne((child) => child.type === "INSTANCE" && child.name === name);
    if ((nested == null ? void 0 : nested.type) === "INSTANCE") setValues(nested, name, values);
  }
  function setTextColor(parent, layer, color, options = {}) {
    const node = parent.findOne((child) => child.type === "TEXT" && child.name === layer);
    if ((node == null ? void 0 : node.type) !== "TEXT") return;
    node.fills = [paint(color)];
    if (options.underline) node.textDecoration = "UNDERLINE";
  }
  function hideNested(parent, name) {
    const nested = parent.findOne((child) => child.name === name);
    if (nested) nested.visible = false;
  }

  // scripts/figma/plugin/components.ts
  var SEVERITIES = ["Critical", "High", "Medium", "Low", "Info"];
  var COLUMNS = { check: 40, severity: 112, host: 144, source: 88, status: 124, assignee: 132, response: 160, age: 100 };
  var severityBars = (filled) => [0, 1, 2, 3].map((bar) => {
    const height = 3 + bar * 2.5;
    return `<rect x="${bar * 4 + 0.5}" y="${11.5 - height}" width="2" height="${height}" fill="${bar < filled ? "ink" : "none"}" stroke="ink"/>`;
  }).join("");
  var STATUS_DOTS = {
    New: '<circle cx="5" cy="5" r="4" fill="none" stroke="ink" stroke-width="2"/>',
    "In progress": '<circle cx="5" cy="5" r="4" fill="none" stroke="ink" stroke-width="2"/><path d="M5 1a4 4 0 0 0 0 8z" fill="ink"/>',
    Closed: '<circle cx="5" cy="5" r="5" fill="ink"/>'
  };
  var chevron = () => icon("Arrow", 10, 6, '<path d="M1 1l4 4l4-4" fill="none" stroke="ink" stroke-width="1.5"/>', "text");
  var cell = (width, ...children) => frame("Cell", { dir: "column", w: width, pad: [0, "3"] }, ...children);
  var line = { w: 1392, pad: ["2", 0], align: "center", stroke: "border-subtle", sides: ["bottom"] };
  var ROWS = [
    ["Default", void 0, true],
    ["Hover", "raised", true],
    ["Highlighted hover", "raised", true],
    ["Selected hover", "raised", true],
    ["No checkbox hover", "raised", false],
    ["Highlighted", void 0, true],
    ["Selected", "accent-tint", true],
    ["No checkbox", void 0, false]
  ];
  var alertRow = ([state, fill, hasCheck]) => component(
    `State=${state}`,
    __spreadProps(__spreadValues({}, line), { sides: ["bottom"], fill }),
    ...hasCheck ? [
      frame(
        "Check",
        __spreadValues({ w: COLUMNS.check, justify: "center" }, state.startsWith("Highlighted") ? { stroke: "accent", strokeWeight: 3, sides: ["left"] } : {}),
        use("Checkbox", { Value: state.startsWith("Selected") ? "On" : "Off", "Show label": false })
      )
    ] : [],
    cell(COLUMNS.severity, use("Severity badge")),
    frame("Alert", { dir: "column", w: "fill", pad: [0, "3"] }, text("Title", "Body medium", "text", { name: "Title", w: "fill" }), text("ID", "Small", "text-secondary", { name: "ID" })),
    cell(COLUMNS.host, text("Host", "Body", "text", { name: "Host" }), text("User", "Small", "text-secondary", { name: "User" })),
    cell(COLUMNS.source, text("Source", "Body", "text", { name: "Source" })),
    cell(COLUMNS.status, use("Status")),
    cell(COLUMNS.assignee, text("Assignee", "Body", "text", { name: "Assignee" })),
    cell(COLUMNS.response, text("Response", "Body", "text", { name: "Response" })),
    cell(COLUMNS.age, text("Age", "Body", "text", { name: "Age" }))
  );
  var HOVER = __spreadValues({
    Button: ["Primary", "Secondary", "Quiet", "Danger"].map((type) => [`Type=${type}, State=Default`, `Type=${type}, State=Hover`]),
    "Filter option": [["Value=Off", "Value=Hover"]],
    "Menu link": [["Current=No", "Current=Hover"]],
    "Alert row": [
      ["State=Default", "State=Hover"],
      ["State=Highlighted", "State=Highlighted hover"],
      ["State=Selected", "State=Selected hover"],
      ["State=No checkbox", "State=No checkbox hover"]
    ]
  }, Object.fromEntries(
    ["Back button", "Page number", "Close button", "Chart bar", "Drop area", "Menu option"].map((name) => [name, [["State=Default", "State=Hover"]]])
  ));
  async function addHoverEffects(components) {
    var _a;
    let count = 0;
    for (const set of components) {
      for (const [from, to] of (_a = HOVER[set.name]) != null ? _a : []) {
        const source = set.children.find((variant) => variant.name === from);
        const target = set.children.find((variant) => variant.name === to);
        if ((source == null ? void 0 : source.type) !== "COMPONENT" || !target) throw new Error(`The component "${set.name}" has no variant "${source ? to : from}".`);
        if (source.reactions.some(({ trigger }) => (trigger == null ? void 0 : trigger.type) === "ON_HOVER")) continue;
        await source.setReactionsAsync([
          {
            trigger: { type: "ON_HOVER" },
            actions: [
              {
                type: "NODE",
                destinationId: target.id,
                navigation: "CHANGE_TO",
                // The same time as "quick" in src/design/tokens.ts.
                transition: { type: "DISSOLVE", easing: { type: "EASE_OUT" }, duration: parseFloat(durations.quick) / 1e3 }
              }
            ]
          }
        ]);
        count += 1;
      }
    }
    return count;
  }
  var withHover = (draw) => [draw(false), draw(true)];
  var stateName = (isHovered) => `State=${isHovered ? "Hover" : "Default"}`;
  var createCloseButton = () => define("Close button", "Closes a window. Code: src/components/Dialog.tsx", withHover(
    (isHovered) => component(
      stateName(isHovered),
      { w: 32, h: 32, align: "center", justify: "center", radius: "small", fill: isHovered ? "hover" : void 0 },
      icon("Cross", 16, 16, '<path d="M2 2l12 12M14 2L2 14" fill="none" stroke="ink" stroke-width="1.5"/>', isHovered ? "text" : "text-secondary")
    )
  ));
  var createChartBar = () => define("Chart bar", "One hour in the bar chart. Code: src/components/BarChart.tsx", withHover(
    (isHovered) => component(stateName(isHovered), { w: 32, h: 72, fill: isHovered ? "accent-hover" : "accent", radius: "small" })
  ));
  var FILE_ICON = '<path d="M17 1H4a3 3 0 0 0-3 3v24a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V11zM17 1v10h10M14 25v-9M10 20l4-4l4 4" fill="none" stroke="ink" stroke-width="2"/>';
  var createDropArea = () => define("Drop area", "Takes a dropped file, or opens the list of files. Code: src/screens/SystemScreen.tsx", withHover(
    (isHovered) => component(
      stateName(isHovered),
      { w: 480, gap: "3", pad: "3", align: "center", justify: "center", stroke: isHovered ? "accent" : "border-control", dashed: true, radius: "medium" },
      icon("File", 28, 32, FILE_ICON, "text-secondary"),
      frame("Hint", { gap: "1" }, text("Drop a JSON file here, or", "Body", "text-secondary"), text("click to choose one", "Body", "accent", { underline: true }))
    )
  ), { dir: "column" });
  var createMenuOption = () => define("Menu option", "One choice of an open menu.", withHover(
    (isHovered) => component(
      stateName(isHovered),
      { w: 320, h: 44, pad: [0, "3"], align: "center", radius: "small", stroke: "border-control", fill: isHovered ? "hover" : void 0 },
      text("Option", "Body", "text", { name: "Option" })
    )
  ), { texts: [{ name: "Option", value: "Option" }], dir: "column" });
  var filterOptionHover = () => component("Value=Hover", { pad: [0, "3"], h: 32, align: "center", stroke: "border-control", fill: "hover" }, text("Option", "Body", "text", { name: "Option" }));
  var menuLinkHover = () => component("Current=Hover", { pad: [0, "3"], h: 52, align: "center" }, text("Screen", "Body", "text", { name: "Screen" }));
  var LATER_VARIANTS = {
    "Filter option": { "Value=Hover": filterOptionHover },
    "Menu link": { "Current=Hover": menuLinkHover },
    "Alert row": Object.fromEntries(ROWS.filter(([state]) => state.endsWith(" hover")).map((row) => [`State=${row[0]}`, () => alertRow(row)]))
  };
  var EMPTY_SAMPLE = {
    Title: "There are no cases",
    Explanation: "Open one from the queue: select the related alerts and choose Add to case."
  };
  var createPageNumber = () => define(
    "Page number",
    "One page of a list. The current page has a border, a tint and bold text. Code: src/components/Pagination.tsx",
    ["Default", "Hover", "Current"].map((state) => {
      const isCurrent = state === "Current";
      return component(
        `State=${state}`,
        {
          w: 32,
          h: 32,
          align: "center",
          justify: "center",
          radius: "small",
          fill: isCurrent ? "accent-tint" : state === "Hover" ? "hover" : void 0,
          stroke: isCurrent ? "accent" : state === "Hover" ? "border-control" : void 0
        },
        text("1", isCurrent ? "Body bold" : "Body medium", isCurrent ? "accent" : "text", { name: "Number" })
      );
    }),
    { texts: [{ name: "Number", value: "1" }] }
  );
  var pageList = (isPhone2 = false) => frame(
    "Pages",
    { gap: "1", align: "center", w: isPhone2 ? "fill" : void 0 },
    ...["1", "2", "3", "4", "5", "\u2026", "20"].map((label, index) => {
      const size = { w: isPhone2 ? "fill" : 32, h: isPhone2 ? 44 : 32 };
      return label === "\u2026" ? frame("Gap", __spreadProps(__spreadValues({}, size), { align: "center", justify: "center" }), text(label, "Body", "text-muted")) : use("Page number", { State: index === 0 ? "Current" : "Default", Number: label }, size);
    })
  );
  var createBackButton = () => define("Back button", "The way back to the page before this one. Always at the top left. Code: src/components/BackButton.tsx", withHover(
    (isHovered) => component(
      stateName(isHovered),
      { gap: "2", pad: [0, "3"], h: 32, align: "center", justify: "center", radius: "small", fill: isHovered ? "hover" : void 0 },
      icon("Arrow", 16, 16, '<path d="M14 8H2.5M7.5 3l-5 5 5 5" fill="none" stroke="ink" stroke-width="1.75"/>', "accent"),
      text("Back", "Body medium", "accent"),
      frame("Shortcut", { pad: [0, "1"], stroke: "accent", radius: "small", justify: "center" }, text("B", "Key", "accent"))
    )
  ), { toggles: ["Shortcut"] });
  function createToast() {
    const undo = () => {
      const button3 = use("Button", { Type: "Secondary", Label: "Undo", "Shortcut key": "U" });
      button3.name = "Undo";
      return button3;
    };
    return define(
      "Toast",
      "Confirms an action. Success goes away after 6 seconds, or 10 seconds with Undo. An error stays until it is dismissed. Code: src/components/Toast.tsx",
      ["Success", "Danger"].map(
        (tone) => component(
          `Tone=${tone}`,
          { w: 464, pad: ["2", "3"], gap: "3", align: "center", fill: "raised", stroke: tone === "Success" ? "success" : "danger", strokeWeight: 4, sides: ["left"], radius: "medium" },
          text("Message", "Body", "text", { name: "Message", w: "fill" }),
          undo(),
          use("Button", { Type: "Quiet", Label: "Dismiss", "Show shortcut": false })
        )
      ),
      { texts: [{ name: "Message", value: "Closed ALT-10460 as false positive." }], toggles: ["Undo"], dir: "column" }
    );
  }
  function createComponents() {
    const all = [];
    const add = (...input) => {
      const node = define(...input);
      all.push(node);
      return node;
    };
    add("Key", "A keyboard key. Shown on every button that has a shortcut.", [
      component("Key", { pad: [0, "1"], stroke: "border-control", radius: "small", justify: "center" }, text("A", "Key", "text", { name: "Key name" }))
    ], { texts: [{ name: "Key name", value: "A" }] });
    const BUTTONS = {
      Primary: { fill: "accent", hover: "accent-hover", ink: "on-accent" },
      Secondary: { hover: "hover", stroke: "border-control", ink: "text" },
      Quiet: { hover: "hover", ink: "accent" },
      Danger: { fill: "danger", hover: "danger-hover", ink: "on-danger" }
    };
    add(
      "Button",
      "Use one primary button for the main action of a screen or window. Code: src/components/Button.tsx",
      Object.entries(BUTTONS).flatMap(
        ([type, look]) => ["Default", "Hover", "Focus", "Disabled"].map((state) => {
          const isDisabled = state === "Disabled";
          const ink = isDisabled ? "text-muted" : look.ink;
          return component(
            `Type=${type}, State=${state}`,
            {
              gap: "2",
              pad: [0, "3"],
              h: 32,
              align: "center",
              justify: "center",
              radius: "small",
              fill: isDisabled ? void 0 : state === "Hover" ? look.hover : look.fill,
              stroke: state === "Focus" ? "focus" : isDisabled ? "border-control" : look.stroke,
              strokeWeight: state === "Focus" ? 2 : 1,
              dashed: isDisabled
            },
            text("Button", "Body medium", ink, { name: "Label" }),
            frame("Shortcut", { pad: [0, "1"], stroke: ink, radius: "small", justify: "center" }, text("A", "Key", ink, { name: "Shortcut key" }))
          );
        })
      ),
      { texts: [{ name: "Label", value: "Button" }, { name: "Shortcut key", value: "A" }], toggles: ["Shortcut"], wrapAt: 480 }
    );
    all.push(createBackButton());
    add(
      "Severity badge",
      "Severity has a word, bars and a colour, so colour is never the only sign. Code: src/components/SeverityBadge.tsx",
      SEVERITIES.map((level, index) => {
        const color = level.toLowerCase();
        return component(
          `Level=${level}`,
          { gap: "2", pad: [0, "2"], h: 24, align: "center", radius: "small", fill: `${color}-tint` },
          icon("Bars", 15, 12, severityBars(4 - index), color),
          text(level, "Small bold", color, { name: "Level" })
        );
      })
    );
    const STATUSES = [
      ["New", "New", "status-new"],
      ["In progress", "In progress", "status-progress"],
      ["Closed", "Closed", "status-closed"],
      ["Open", "New", "status-new"],
      ["Contained", "In progress", "status-progress"]
    ];
    add(
      "Status",
      "The state of an alert or a case. The dot is empty, half or full. Code: src/components/StatusBadge.tsx",
      STATUSES.map(
        ([status, dot, color]) => component(`Status=${status}`, { gap: "2", align: "center" }, icon("Dot", 10, 10, STATUS_DOTS[dot], color), text(status, color === "status-new" ? "Body medium" : "Body", color, { name: "Status name" }))
      )
    );
    const CHECKS = [
      ["Off", ""],
      ["On", '<path d="M4 8l3 3l5-6" fill="none" stroke="ink" stroke-width="2"/>'],
      ["Partly on", '<path d="M4 8h8" fill="none" stroke="ink" stroke-width="2"/>']
    ];
    add(
      "Checkbox",
      "Partly on means that some items on the page are selected. Code: src/components/Checkbox.tsx",
      CHECKS.map(([value2, mark]) => {
        const isOn = value2 !== "Off";
        return component(
          `Value=${value2}`,
          { gap: "2", align: "center", h: 24 },
          frame("Box", { w: 16, h: 16, radius: "small", fill: isOn ? "accent" : "canvas", stroke: isOn ? "accent" : "border-control" }, ...mark ? [icon("Mark", 16, 16, mark, "on-accent")] : []),
          text("Label", "Body", "text", { name: "Label" })
        );
      }),
      { texts: [{ name: "Label", value: "Label" }], toggles: ["Label"] }
    );
    add(
      "Text field",
      "Give every field a visible label. An error says how to fix the problem. Code: src/components/Field.tsx",
      ["Empty", "Filled", "Focus", "Error"].map(
        (state) => component(
          `State=${state}`,
          { dir: "column", gap: "1", w: 280 },
          text("Label", "Small medium", "text-secondary", { name: "Label" }),
          frame(
            "Box",
            { w: "fill", h: 32, pad: [0, "2"], align: "center", radius: "small", fill: "canvas", stroke: state === "Error" ? "danger" : state === "Focus" ? "focus" : "border-control", strokeWeight: state === "Focus" ? 2 : 1 },
            text("Value", "Body", state === "Empty" ? "text-muted" : "text", { name: "Value", w: "fill" })
          ),
          ...state === "Error" ? [text("Enter a title for the case.", "Small", "danger", { name: "Error", w: "fill" })] : []
        )
      ),
      { texts: [{ name: "Label", value: "Label" }, { name: "Value", value: "Value" }], wrapAt: 640 }
    );
    add("Menu", "A choice of one value. Code: Select in src/components/Field.tsx", [
      component(
        "Menu",
        { dir: "column", gap: "1", w: 132 },
        text("Label", "Small medium", "text-secondary", { name: "Label" }),
        frame("Box", { w: "fill", h: 32, pad: [0, "3"], gap: "2", align: "center", radius: "small", fill: "canvas", stroke: "border-control" }, text("Value", "Body", "text", { name: "Value", w: "fill" }), chevron())
      )
    ], { texts: [{ name: "Label", value: "Label" }, { name: "Value", value: "Value" }], toggles: ["Label"] });
    add("Text area", "Longer text, such as a note or a reason. Code: src/components/Field.tsx", [
      component(
        "Text area",
        { dir: "column", gap: "1", w: 340 },
        text("Label", "Small medium", "text-secondary", { name: "Label" }),
        frame("Box", { w: "fill", h: 73, pad: ["1", "2"], radius: "small", fill: "canvas", stroke: "border-control" }),
        text("Hint", "Small", "text-muted", { name: "Hint", w: "fill" })
      )
    ], { texts: [{ name: "Label", value: "Add a note" }, { name: "Hint", value: "Press Ctrl+Enter to save, or Esc to leave the box." }], toggles: ["Hint"] });
    add(
      "Filter option",
      "One value of a filter. Put several side by side in a filter group.",
      [
        component("Value=Off", { pad: [0, "3"], h: 32, align: "center", stroke: "border-control" }, text("Option", "Body", "text", { name: "Option" })),
        component("Value=On", { pad: [0, "3"], h: 32, align: "center", stroke: "accent", fill: "accent-tint" }, text("Option", "Body bold", "accent", { name: "Option" })),
        filterOptionHover()
      ],
      { texts: [{ name: "Option", value: "Option" }] }
    );
    const group = (label, options) => [
      text(label, "Small medium", "text-secondary"),
      frame("Options", {}, ...options.map(([option, isOn]) => use("Filter option", { Value: isOn ? "On" : "Off", Option: option })))
    ];
    add("Filter group", "Turns values of one filter on or off. Code: src/components/FilterGroup.tsx", [
      component("Filter=Severity", { dir: "column", gap: "1" }, ...group("Severity", SEVERITIES.map((level) => [level, false]))),
      component("Filter=Status", { dir: "column", gap: "1" }, ...group("Status", [["New", false], ["In progress", false], ["Closed", false]]))
    ], { dir: "column" });
    add(
      "Menu link",
      "A link in the top bar.",
      [
        component("Current=No", { pad: [0, "3"], h: 52, align: "center" }, text("Screen", "Body", "text-secondary", { name: "Screen" })),
        component("Current=Yes", { pad: [0, "3"], h: 52, align: "center", stroke: "accent", strokeWeight: 2, sides: ["bottom"] }, text("Screen", "Body bold", "text", { name: "Screen" })),
        menuLinkHover()
      ],
      { texts: [{ name: "Screen", value: "Screen" }] }
    );
    const screens = ["Dashboard", "Alert queue", "Cases", "System"];
    add(
      "Top bar",
      "The same on every screen. Code: src/app/Layout.tsx",
      screens.map(
        (current) => component(
          `Screen=${current}`,
          { w: 1440, h: 52, pad: [0, "5"], gap: "4", align: "center", fill: "surface", stroke: "border-subtle", sides: ["bottom"] },
          text("SOC triage", "Heading"),
          frame("Links", { w: "fill", gap: "1" }, ...screens.map((screen2) => use("Menu link", { Current: screen2 === current ? "Yes" : "No", Screen: screen2 }))),
          use("Button", { Type: "Quiet", Label: "Shortcuts", "Shortcut key": "?" }),
          use("Menu", { Value: "Asha Menon", "Show label": false })
        )
      ),
      { dir: "column" }
    );
    add(
      "Top bar tablet",
      "The top bar on tablets: the same links with less space. Code: src/app/Layout.module.css",
      screens.map(
        (current) => component(
          `Screen=${current}`,
          { w: 768, h: 52, pad: [0, "4"], gap: "2", align: "center", fill: "surface", stroke: "border-subtle", sides: ["bottom"] },
          text("SOC triage", "Heading"),
          frame(
            "Links",
            { w: "fill" },
            ...screens.map(
              (screen2) => frame(
                screen2,
                __spreadValues({ pad: [0, "2"], h: 52, align: "center" }, screen2 === current ? { stroke: "accent", strokeWeight: 2, sides: ["bottom"] } : {}),
                text(screen2, screen2 === current ? "Body bold" : "Body", screen2 === current ? "text" : "text-secondary")
              )
            )
          ),
          use("Button", { Type: "Quiet", Label: "Shortcuts", "Shortcut key": "?" }),
          use("Menu", { Value: "Asha Menon", "Show label": false })
        )
      ),
      { dir: "column" }
    );
    const phoneBar = (isOpen) => frame(
      "Bar",
      { w: "fill", h: 56, pad: [0, "4"], align: "center", stroke: "border-subtle", sides: ["bottom"] },
      text("SOC triage", "Heading", "text", { w: "fill" }),
      frame(
        "Menu button",
        { h: 44, pad: [0, "3"], gap: "2", align: "center", radius: "small", stroke: "border-control" },
        icon("Icon", 16, 16, `<path d="${isOpen ? "M3 3l10 10M13 3L3 13" : "M1 3h14M1 8h14M1 13h14"}" fill="none" stroke="ink" stroke-width="2"/>`, "text"),
        text("Menu", "Body medium")
      )
    );
    add("Top bar phone", "One line that stays in view. The links are in the phone menu. Code: src/app/Layout.tsx", [
      component("Top bar phone", { w: 375, fill: "surface" }, phoneBar(false))
    ]);
    add("Phone menu", "Opens from the top bar on phones. It closes with Menu, Esc or a tap beside it. Code: src/app/Layout.tsx", [
      component(
        "Phone menu",
        { dir: "column", w: 375, fill: "surface", stroke: "border-control", sides: ["bottom"] },
        phoneBar(true),
        frame(
          "Items",
          { dir: "column", w: "fill", pad: ["3", "4"], gap: "3" },
          frame(
            "Links",
            { dir: "column", w: "fill" },
            ...screens.map((screen2) => {
              const isCurrent = screen2 === "Alert queue";
              return frame(
                screen2,
                __spreadValues({ w: "fill", h: 48, pad: [0, "3"], align: "center" }, isCurrent ? { fill: "accent-tint", stroke: "accent", strokeWeight: 3, sides: ["left"] } : {}),
                text(screen2, isCurrent ? "Body bold" : "Body", isCurrent ? "text" : "text-secondary")
              );
            })
          ),
          use("Button", { Type: "Quiet", Label: "Shortcuts", "Show shortcut": false }, { h: 48 }),
          use("Menu", { Label: "Working as", Value: "Asha Menon" }, { w: "fill" })
        )
      )
    ]);
    const heading = (label, width) => frame(label, { w: width, pad: [0, "3"] }, text(label, "Body bold", "text"));
    const headings = (hasCheck) => [
      ...hasCheck ? [frame("Check", { w: COLUMNS.check, justify: "center" }, use("Checkbox", { "Show label": false }))] : [],
      heading("Severity", COLUMNS.severity),
      heading("Alert", "fill"),
      heading("Host and user", COLUMNS.host),
      heading("Source", COLUMNS.source),
      heading("Status", COLUMNS.status),
      heading("Assignee", COLUMNS.assignee),
      heading("Response", COLUMNS.response),
      heading("Age", COLUMNS.age)
    ];
    add(
      "Table header",
      "Column names for alert rows.",
      [component("Checkbox=Yes", __spreadProps(__spreadValues({}, line), { sides: ["bottom"], fill: "raised" }), ...headings(true)), component("Checkbox=No", __spreadProps(__spreadValues({}, line), { sides: ["bottom"], fill: "raised" }), ...headings(false))],
      { dir: "column" }
    );
    add(
      "Alert row",
      "One alert in the queue, a case or the dashboard. Severity, status and all texts can be changed. Code: src/screens/AlertTable.tsx",
      ROWS.map(alertRow),
      {
        dir: "column",
        texts: [
          { name: "Title", value: "Mass file rename on WS-FIN-030" },
          { name: "ID", value: "ALT-10460" },
          { name: "Host", value: "WS-FIN-030" },
          { name: "User", value: "l.costa" },
          { name: "Source", value: "Endpoint" },
          { name: "Assignee", value: "Unassigned" },
          { name: "Response", value: "Due in 12 min" },
          { name: "Age", value: "3 min" }
        ]
      }
    );
    const fact = (label, ...values) => frame("Fact", { dir: "column", w: "fill" }, text(label, "Small", "text-muted", { name: `Label: ${label}` }), ...values);
    const value = (name) => text(name, "Body", "text", { name, w: "fill" });
    const facts = (size) => {
      const host = fact("Host and user", value("Host"), text("User", "Small", "text-secondary", { name: "User" }));
      const others = ["Source", "Assignee", "Response", "Age"].map((name) => fact(name, value(name)));
      if (size === "Tablet") return [frame("Facts", { w: "fill", gap: "3" }, host, ...others)];
      const [source, assignee, response, age] = others;
      source.visible = false;
      return [
        frame("Facts 1", { w: "fill", gap: "3" }, host, source, assignee),
        frame("Facts 2", { w: "fill", gap: "3" }, response, age)
      ];
    };
    add(
      "Alert card",
      "An alert on tablets and phones, where the table has no room for its columns. Code: src/screens/AlertTable.module.css",
      [["Phone", 343], ["Tablet", 720]].flatMap(
        ([size, width]) => ROWS.filter(([state]) => !/hover$/i.test(state)).map(
          ([state, fill, hasCheck]) => component(
            `Size=${size}, State=${state}`,
            {
              dir: "column",
              w: width,
              pad: "3",
              gap: "2",
              fill,
              stroke: state === "Highlighted" ? "accent" : "border-subtle",
              strokeWeight: state === "Highlighted" ? 3 : 1,
              sides: [state === "Highlighted" ? "left" : "bottom"]
            },
            frame(
              "Top line",
              { w: "fill", gap: "2", align: "center" },
              ...hasCheck ? [use("Checkbox", { Value: state === "Selected" ? "On" : "Off", "Show label": false })] : [],
              frame("Severity", { w: "fill" }, use("Severity badge")),
              use("Status")
            ),
            frame("Alert", { dir: "column", w: "fill" }, text("Title", "Body medium", "text", { name: "Title", w: "fill" }), text("ID", "Small", "text-secondary", { name: "ID" })),
            ...facts(size)
          )
        )
      ),
      {
        wrapAt: 1552,
        texts: [
          { name: "Title", value: "Mass file rename on WS-FIN-030" },
          { name: "ID", value: "ALT-10460" },
          { name: "Host", value: "WS-FIN-030" },
          { name: "User", value: "l.costa" },
          { name: "Source", value: "Endpoint" },
          { name: "Assignee", value: "Unassigned" },
          { name: "Response", value: "Due in 12 min" },
          { name: "Age", value: "3 min" }
        ]
      }
    );
    all.push(createPageNumber());
    add("Page numbers", "Moves between pages of the queue. Code: src/components/Pagination.tsx", [
      component(
        "Page numbers",
        { w: 1392, pad: "3", gap: "2", align: "center" },
        text("Range", "Body", "text-secondary", { name: "Range", w: "fill" }),
        pageList()
      )
    ], { texts: [{ name: "Range", value: "1 to 25 of 500 alerts" }] });
    add("Panel header", 'The title of a panel. The panel itself is a frame with the "surface" colour. Code: src/components/Panel.tsx', [
      component("Panel header", { w: 340, h: 32, gap: "3", align: "center" }, text("Panel title", "Heading", "text", { name: "Panel title", w: "fill" }), frame("Action", {}, use("Button", { Type: "Quiet", Label: "Copy evidence", "Show shortcut": false })))
    ], { texts: [{ name: "Panel title", value: "Panel title" }], toggles: ["Action"] });
    add(
      "Number tile",
      "One number for the shift. Needs action is only for numbers that someone must act on. Code: src/components/StatTile.tsx",
      [false, true].map(
        (needsAction) => component(
          `Needs action=${needsAction ? "Yes" : "No"}`,
          { dir: "column", w: 265, pad: ["3", "4"], radius: "medium", fill: "surface", stroke: needsAction ? "danger" : "border-subtle" },
          text("Label", "Body", "text-secondary", { name: "Label", w: "fill" }),
          text("0", "Figure", needsAction ? "danger" : "text", { name: "Number" }),
          text("Detail", "Small", "text-muted", { name: "Detail", w: "fill" })
        )
      ),
      { texts: [{ name: "Label", value: "Open" }, { name: "Number", value: "120" }, { name: "Detail", value: "Detail" }], toggles: ["Detail"] }
    );
    add("Detail row", "A label and its value. Code: src/components/DetailList.tsx", [
      component("Font=Text", { w: 340, gap: "3" }, text("Label", "Body", "text-muted", { name: "Label", w: 128 }), text("Value", "Body", "text", { name: "Value", w: "fill" })),
      component("Font=Code", { w: 340, gap: "3" }, text("Label", "Body", "text-muted", { name: "Label", w: 128 }), text("Value", "Code", "text", { name: "Value", w: "fill" }))
    ], { texts: [{ name: "Label", value: "Host" }, { name: "Value", value: "SRV-DC01" }], dir: "column" });
    add(
      "Timeline event",
      "One piece of evidence. The last event is the alert itself. Code: src/components/Timeline.tsx",
      [false, true].map(
        (isAlert) => component(
          `Type=${isAlert ? "Alert raised" : "Evidence"}`,
          { w: 640, gap: "3" },
          text("00:00:00", "Code", "text-secondary", { name: "Time" }),
          icon("Dot", 12, 21, isAlert ? '<circle cx="6" cy="10" r="6" fill="ink"/>' : '<circle cx="6" cy="10" r="5" fill="none" stroke="ink" stroke-width="2"/>', isAlert ? "accent" : "border-control"),
          ...isAlert ? [] : [frame("Tag", { pad: [0, "1"], stroke: "border-control", radius: "small" }, text("Process", "Caption", "text-secondary", { name: "Kind" }))],
          text("Event", "Body medium", "text", { name: "Event", w: "fill" })
        )
      ),
      { texts: [{ name: "Time", value: "15:40:58" }, { name: "Kind", value: "Process" }, { name: "Event", value: "rundll32.exe opened lsass.exe" }], dir: "column" }
    );
    add(
      "Outcome",
      "A choice in the window that closes an alert. Code: src/screens/CloseAlertsDialog.tsx",
      [false, true].map(
        (isOn) => component(
          `Chosen=${isOn ? "Yes" : "No"}`,
          { w: 464, pad: ["2", "3"], gap: "3", align: "center", radius: "small", stroke: isOn ? "accent" : "border-control", fill: isOn ? "accent-tint" : void 0 },
          icon("Radio", 16, 16, `<circle cx="8" cy="8" r="7" fill="none" stroke="ink"/>${isOn ? '<circle cx="8" cy="8" r="4" fill="ink"/>' : ""}`, isOn ? "accent" : "border-control"),
          frame("Texts", { dir: "column", w: "fill" }, text("Outcome", "Body medium", "text", { name: "Outcome" }), text("Meaning", "Small", "text-secondary", { name: "Meaning", w: "fill" })),
          use("Key", { "Key name": "1" })
        )
      ),
      { texts: [{ name: "Outcome", value: "True positive" }, { name: "Meaning", value: "The activity was malicious or broke policy." }], dir: "column" }
    );
    const BANNERS = [
      ["Warning", "warning", "warning-tint", "Test scenario is on: Slow (loading states)."],
      ["Success", "success", "success-tint", "Imported 2 alerts."],
      ["Danger", "danger", "danger-tint", "Connection lost. The numbers on this page may be out of date."]
    ];
    add(
      "Banner",
      "A message about the whole console that stays on the page. Code: src/components/Banner.tsx",
      BANNERS.map(
        ([tone, color, tint]) => component(
          `Tone=${tone}`,
          { w: 1440, pad: ["2", "4"], gap: "4", align: "center", fill: tint, stroke: color, strokeWeight: 3, sides: ["left"] },
          text("Message", "Body", "text", { name: "Message", w: "fill" }),
          frame("Action", {}, use("Button", { Type: "Secondary", Label: "Return to normal", "Show shortcut": false }))
        )
      ),
      { texts: [{ name: "Message", value: BANNERS[0][3] }], toggles: ["Action"], dir: "column" }
    );
    add(
      "State message",
      "Shown when there is nothing to list or something failed. Always say what to do next. Code: src/components/StateMessage.tsx",
      [false, true].map(
        (isError) => component(
          `Type=${isError ? "Error" : "Empty"}`,
          __spreadValues({ dir: "column", w: 640, pad: "5", gap: "2", align: "center" }, isError ? { fill: "danger-tint", stroke: "danger", strokeWeight: 3, sides: ["left"] } : {}),
          text("Title", "Heading", "text", { name: "Title", w: "fill", align: "CENTER" }),
          text("Explanation", "Body", isError ? "text" : "text-secondary", { name: "Explanation", w: "fill", align: "CENTER" }),
          frame("Action", {}, use("Button", { Type: "Secondary", Label: isError ? "Try again" : "Go to the alert queue", "Show shortcut": false }))
        )
      ),
      { texts: [{ name: "Title", value: EMPTY_SAMPLE.Title }, { name: "Explanation", value: EMPTY_SAMPLE.Explanation }], toggles: ["Action"], dir: "column" }
    );
    all.push(createToast());
    add("Loading line", "Holds the space of content that is still loading. Code: src/components/Skeleton.tsx", [
      component("Loading line", { w: 480, h: 20, radius: "small", fill: "raised" })
    ]);
    all.push(createCloseButton(), createChartBar(), createDropArea(), createMenuOption());
    return all;
  }

  // src/labels.ts
  var scenarioLabels = {
    normal: "Normal",
    slow: "Slow (loading states)",
    empty: "No data (empty states)",
    error: "Failing (error states)"
  };

  // scripts/figma/plugin/screens.ts
  var DEVICES = {
    desktop: { width: 1440, height: 740, suffix: "" },
    large: { width: 1600, height: 820, suffix: ", 1920", scale: 1.2 },
    tablet: { width: 768, height: 1024, suffix: ", tablet" },
    phone: { width: 375, height: 812, suffix: ", phone" }
  };
  var device = "desktop";
  var isDesktop = () => device === "desktop" || device === "large";
  var isPhone = () => device === "phone";
  var deviceOf = (screenName) => {
    var _a;
    return (_a = Object.keys(DEVICES).find((key) => DEVICES[key].suffix && screenName.endsWith(DEVICES[key].suffix))) != null ? _a : "desktop";
  };
  var phoneFill = () => isPhone() ? "fill" : void 0;
  var rowOrColumn = () => isDesktop() ? "row" : "column";
  var POPUPS = {
    shortcuts: "Popup: Keyboard shortcuts",
    addOne: "Popup: Add one alert to a case",
    addSelected: "Popup: Add selected alerts to a case",
    closeOne: "Popup: Close one alert",
    closeSelected: "Popup: Close selected alerts",
    addOpened: "Popup: Add opened alert to a case",
    closeOpened: "Popup: Close opened alert",
    scenario: "Popup: Choose a scenario"
  };
  var isPopup = (name) => Object.values(POPUPS).some((popup2) => name.startsWith(popup2));
  var SCROLLING = "Scrolling part";
  var END_SPACE = "Space at the end";
  var CLOSED_ALERT = "04 Alert closed";
  var OLD_SCREENS = ["04 Close alert", "13 Keyboard shortcuts"];
  var toRow = ([level, title, id, host, user, source, status, assignee, response, age]) => ({
    level,
    title,
    id,
    host,
    user,
    source,
    status,
    assignee,
    response,
    age
  });
  var QUEUE = [
    ["Critical", "Mass file rename on WS-FIN-030", "ALT-10460, in CASE-201", "WS-FIN-030", "l.costa", "Endpoint", "New", "Unassigned", "4 h 51 min overdue", "5 h 6 min"],
    ["Critical", "LSASS memory read on SRV-BACKUP01", "ALT-10056", "SRV-BACKUP01", "svc-backup", "Endpoint", "In progress", "Mei Tanaka", "Taken", "2 d 15 h"],
    ["Critical", "Mass file rename on WS-LEGAL-023", "ALT-10418, in CASE-201", "WS-LEGAL-023", "f.haddad", "Endpoint", "In progress", "Asha Menon", "Taken", "12 h 31 min"],
    ["Critical", "LSASS memory read on SRV-DC02", "ALT-10442", "SRV-DC02", "svc-sql", "Endpoint", "In progress", "Mei Tanaka", "Taken", "7 h 3 min"],
    ["High", "Password spray from 203.0.113.187", "ALT-10467, in CASE-203", "SRV-WEB01", "adm.kapoor", "Identity", "New", "Unassigned", "3 h 43 min overdue", "4 h 43 min"],
    ["High", "Impossible travel for v.rao", "ALT-10489", "WS-HR-012", "v.rao", "Identity", "New", "Unassigned", "40 min overdue", "1 h 40 min"],
    ["High", "Password spray from 203.0.113.120", "ALT-10494, in CASE-203", "SRV-DC01", "svc-deploy", "Identity", "New", "Unassigned", "6 min overdue", "1 h 6 min"],
    ["High", "Impossible travel for v.rao", "ALT-10500", "WS-LEGAL-044", "v.rao", "Identity", "New", "Unassigned", "Due in 53 min", "6 min"],
    ["High", "Impossible travel for o.petrov", "ALT-10214", "WS-FIN-018", "o.petrov", "Identity", "In progress", "Rohan Das", "Taken", "1 d 17 h"],
    ["High", "Regular connections from WS-FIN-014 to secure-login68.test", "ALT-10223", "WS-FIN-014", "v.rao", "Network", "In progress", "Daniel Okafor", "Taken", "1 d 16 h"]
  ].map(toRow);
  var MORE_QUEUE = [
    ["High", "Regular connections from WS-FIN-036 to invoice-verify79.test", "ALT-10264", "WS-FIN-036", "b.fischer", "Network", "In progress", "Rohan Das", "Taken", "1 d 7 h"],
    ["High", "Bucket corp-payroll-exports-prod is open to the internet", "ALT-10273", "SRV-SQL02", "svc-backup", "Cloud", "In progress", "Asha Menon", "Taken", "1 d 6 h"],
    ["High", "Impossible travel for i.mukherjee", "ALT-10349", "WS-LEGAL-028", "i.mukherjee", "Identity", "In progress", "Sofia Alvarez", "Taken", "23 h 56 min"],
    ["High", "Password spray from 198.51.100.242", "ALT-10369", "SRV-FILE01", "svc-sql", "Identity", "In progress", "Asha Menon", "Taken", "21 h 57 min"],
    ["High", "Password spray from 203.0.113.59", "ALT-10381", "SRV-WEB01", "svc-deploy", "Identity", "In progress", "Sofia Alvarez", "Taken", "20 h 4 min"],
    ["High", "Bucket corp-payroll-exports-staging is open to the internet", "ALT-10410", "SRV-WEB01", "svc-deploy", "Cloud", "In progress", "Daniel Okafor", "Taken", "14 h 26 min"],
    ["High", "Regular connections from WS-LEGAL-006 to secure-docs98.example", "ALT-10426", "WS-LEGAL-006", "i.mukherjee", "Network", "In progress", "Daniel Okafor", "Taken", "10 h 2 min"],
    ["High", "Regular connections from WS-ENG-023 to portal-cdn97.example", "ALT-10427", "WS-ENG-023", "b.fischer", "Network", "In progress", "Sofia Alvarez", "Taken", "9 h 59 min"],
    ["High", "Impossible travel for b.fischer", "ALT-10429", "WS-SALES-009", "b.fischer", "Identity", "In progress", "Asha Menon", "Taken", "9 h 47 min"],
    ["High", "Impossible travel for p.ghosh", "ALT-10436", "WS-SALES-042", "p.ghosh", "Identity", "In progress", "Rohan Das", "Taken", "7 h 59 min"],
    ["High", "Impossible travel for c.nguyen", "ALT-10439", "WS-ENG-008", "c.nguyen", "Identity", "In progress", "Asha Menon", "Taken", "7 h 35 min"],
    ["High", "Impossible travel for b.fischer", "ALT-10456", "WS-HR-021", "b.fischer", "Identity", "In progress", "Daniel Okafor", "Taken", "5 h 38 min"],
    ["High", "Impossible travel for o.petrov", "ALT-10479", "WS-ENG-001", "o.petrov", "Identity", "In progress", "Sofia Alvarez", "Taken", "2 h 54 min"],
    ["High", "Impossible travel for h.lindqvist", "ALT-10480", "WS-SALES-001", "h.lindqvist", "Identity", "In progress", "Daniel Okafor", "Taken", "2 h 32 min"],
    ["Medium", "New access key created for svc-backup", "ALT-10086", "SRV-WEB01", "svc-backup", "Cloud", "New", "Unassigned", "2 d 4 h overdue", "2 d 8 h"]
  ].map(toRow);
  var CASE_ALERTS = [
    ["Medium", "r.kapoor opened a suspected phishing link", "ALT-10415", "WS-OPS-037", "r.kapoor", "Email", "In progress", "Daniel Okafor", "Taken", "13 h 6 min"],
    ["Medium", "i.mukherjee opened a suspected phishing link", "ALT-10423", "WS-FIN-004", "i.mukherjee", "Email", "Closed", "Rohan Das", "Done", "11 h 47 min"],
    ["Medium", "c.nguyen opened a suspected phishing link", "ALT-10440", "WS-FIN-029", "c.nguyen", "Email", "Closed", "Asha Menon", "Done", "7 h 29 min"],
    ["Medium", "l.costa opened a suspected phishing link", "ALT-10481", "WS-LEGAL-033", "l.costa", "Email", "Closed", "Mei Tanaka", "Done", "2 h 28 min"]
  ].map(toRow);
  function responseColor(response) {
    if (response === "Taken") return "response-taken";
    if (response === "Done") return "response-done";
    return response.endsWith("overdue") ? "response-overdue" : "response-soon";
  }
  function alertRow2(row, state) {
    const instance = use(
      isDesktop() ? "Alert row" : "Alert card",
      __spreadProps(__spreadValues({}, isDesktop() ? {} : { Size: isPhone() ? "Phone" : "Tablet" }), { State: state, Title: row.title, ID: row.id, Host: row.host, User: row.user, Source: row.source, Assignee: row.assignee, Response: row.response, Age: row.age }),
      { w: "fill" }
    );
    setNested(instance, "Severity badge", { Level: row.level });
    setNested(instance, "Status", { Status: row.status });
    setTextColor(instance, "Response", responseColor(row.response));
    if (row.assignee === "Unassigned") setTextColor(instance, "Assignee", "text-secondary");
    return instance;
  }
  var button = (label, type = "Secondary", shortcut, w) => use(
    "Button",
    __spreadValues({ Type: type, Label: label }, shortcut && !isPhone() ? { "Shortcut key": shortcut } : { "Show shortcut": false }),
    __spreadValues({ w }, isPhone() ? { h: 44 } : {})
  );
  var backButton = () => use("Back button", { "Show shortcut": !isPhone() }, isPhone() ? { h: 44 } : {});
  var panel = (title, children, options = {}) => {
    var _a, _b;
    return frame(
      `Panel: ${title}`,
      { dir: "column", gap: "2", pad: "4", w: (_a = options.w) != null ? _a : "fill", h: options.h, fill: "surface", stroke: "border-subtle", radius: "medium" },
      use("Panel header", { "Panel title": title, "Show action": (_b = options.hasAction) != null ? _b : false }, { w: "fill" }),
      ...children
    );
  };
  var details = (rows, font = "Text") => rows.map(
    ([label, value]) => isPhone() && font === "Code" ? frame(label, { dir: "column", w: "fill" }, text(label, "Body", "text-muted"), text(value, "Code", "text", { w: "fill" })) : use("Detail row", { Font: font, Label: label, Value: value }, { w: "fill" })
  );
  function phoneOrRowActions(actions) {
    if (!isPhone()) return frame("Actions", { gap: "2", align: "center" }, ...actions);
    return frame(
      "Actions",
      { dir: "column", w: "fill", gap: "2" },
      ...actions.length > 1 ? [frame("Other actions", { w: "fill", gap: "2" }, ...actions.slice(0, -1))] : [],
      ...actions.slice(-1)
    );
  }
  function pageHeader(title, context, actions = [], back) {
    const isStacked = isPhone() || !isDesktop() && actions.length > 1;
    const start = frame(
      "Title and context",
      { dir: "column", gap: "1", w: "fill" },
      text(title, "Title", "text", { w: "fill" }),
      ...context.length > 0 ? [frame("Context", __spreadValues({ gap: "3", align: "center" }, isPhone() ? { w: "fill", wrap: true } : {}), ...context)] : []
    );
    return frame(
      "Page header",
      isStacked ? { dir: "column", w: "fill", gap: "3" } : { w: "fill", gap: "5", align: "end" },
      back ? frame("Back and title", { dir: isPhone() ? "column" : "row", gap: "2", w: "fill" }, back, start) : start,
      ...actions.length > 0 ? [phoneOrRowActions(actions)] : []
    );
  }
  var topBar = (current) => isPhone() ? use("Top bar phone", {}, { w: "fill" }) : use(isDesktop() ? "Top bar" : "Top bar tablet", { Screen: current }, { w: "fill" });
  function screen(name, current, content, banner) {
    const node = frame(
      name + DEVICES[device].suffix,
      { dir: "column", w: DEVICES[device].width, fill: "canvas" },
      topBar(current),
      ...banner ? [use("Banner", { Tone: "Warning", Message: `Test scenario is on: ${banner}.` }, { w: "fill" })] : [],
      frame("Content", { dir: "column", w: "fill", pad: isPhone() ? "4" : "5", gap: "4" }, ...content)
    );
    node.minHeight = DEVICES[device].height;
    node.clipsContent = true;
    return node;
  }
  var filters = () => isPhone() ? phoneFilters() : allFilters();
  var phoneFilters = () => frame(
    "Filters",
    { w: "fill", gap: "3", align: "end" },
    use("Text field", { State: "Empty", Label: "Search", Value: "Title, host, user, IP or ID" }, { w: "fill" }),
    use("Button", { Type: "Secondary", Label: "Filters", "Show shortcut": false })
  );
  var allFilters = () => frame(
    "Filters",
    { w: "fill", gap: "3", align: "end", wrap: !isDesktop() },
    use("Text field", { State: "Empty", Label: "Search", Value: "Title, host, user, IP or ID" }),
    use("Filter group", { Filter: "Severity" }),
    use("Filter group", { Filter: "Status" }),
    use("Menu", { Label: "Source", Value: "All sources" }),
    use("Menu", { Label: "Assignee", Value: "Anyone" }),
    use("Menu", { Label: "Sort by", Value: "Priority" })
  );
  function makeLabelBold(checkbox) {
    const label = checkbox.findOne((layer) => layer.type === "TEXT");
    if ((label == null ? void 0 : label.type) === "TEXT") restyle(label, "Body bold", "text");
  }
  function queueHeader(selectedCount) {
    const value = selectedCount > 0 ? "Partly on" : "Off";
    if (!isDesktop()) {
      const checkbox = use("Checkbox", { Value: value, Label: "Select all alerts on this page" });
      makeLabelBold(checkbox);
      return frame("Select all", { w: "fill", pad: ["2", "3"], stroke: "border-subtle", sides: ["bottom"], fill: "raised" }, checkbox);
    }
    const header = use("Table header", { Checkbox: "Yes" }, { w: "fill" });
    setNested(header, "Checkbox", { Value: value });
    return header;
  }
  var smallTableHeader = () => isDesktop() ? [use("Table header", { Checkbox: "No" }, { w: "fill" })] : [];
  function nameAlertStatus(header) {
    const label = "findOne" in header ? header.findOne((layer) => layer.type === "TEXT" && layer.characters === "Status") : null;
    if ((label == null ? void 0 : label.type) !== "TEXT") return false;
    label.characters = "Alert status";
    return true;
  }
  var caseHint = () => text("Each alert keeps its own status. Changing the case status does not change it.", "Body", "text-secondary", { name: "Hint", w: "fill" });
  var pageNumbers = () => isPhone() ? frame(
    "Page numbers",
    { dir: "column", w: "fill", pad: "3", gap: "2" },
    text("1 to 25 of 500 alerts", "Body", "text-secondary"),
    pageList(true)
  ) : use("Page numbers", {}, { w: "fill" });
  function queueActions(selectedCount) {
    const target = text(selectedCount > 0 ? `${selectedCount} selected` : "Highlighted: ALT-10460", "Body", "text-secondary", isPhone() ? {} : { w: 192 });
    const w = phoneFill();
    const actions = [button("Assign to me", "Secondary", "A", w), button("Add to case", "Secondary", "E", w), button("Close", "Secondary", "C")];
    const clear = selectedCount > 0 ? [button("Clear selection", "Quiet")] : [];
    const line2 = { w: "fill", pad: ["2", "3"], gap: "2", stroke: "border-subtle", sides: ["bottom"] };
    return isPhone() ? frame(
      "Actions for alerts",
      { dir: "column", w: DEVICES.phone.width, pad: ["2", "4"], gap: "2", fill: "raised", stroke: "border-control", sides: ["top"] },
      frame("Selection", { w: "fill", align: "center" }, frame("Count", { w: "fill" }, target), ...clear),
      frame("Buttons", { w: "fill", gap: "2" }, ...actions)
    ) : frame("Actions for alerts", __spreadProps(__spreadValues({}, line2), { sides: ["bottom"], align: "center" }), target, ...actions, ...clear);
  }
  function queue(selectedCount) {
    return frame(
      "Queue",
      { dir: "column", w: "fill", fill: "surface", stroke: "border-subtle", radius: "medium" },
      ...isPhone() ? [] : [queueActions(selectedCount)],
      queueHeader(selectedCount),
      ...QUEUE.map((row, index) => alertRow2(row, index < selectedCount ? "Selected" : index === 0 && !isPhone() ? "Highlighted" : "Default")),
      pageNumbers()
    );
  }
  function queueScreen(name, selectedCount) {
    const node = screen(name, "Alert queue", [pageHeader("Alert queue", [text("500 alerts in this view", "Body", "text-secondary")]), filters(), queue(selectedCount)]);
    if (isPhone() && selectedCount > 0) {
      showOnlyFirstView(node);
      const actions = queueActions(selectedCount);
      placeOnTop(node, actions, DEVICES.phone.height - actions.height);
      actions.constraints = { horizontal: "STRETCH", vertical: "MAX" };
    }
    return node;
  }
  function showOnlyFirstView(node) {
    node.layoutSizingVertical = "FIXED";
    node.resize(DEVICES[device].width, DEVICES[device].height);
  }
  function placeOnTop(node, layer, y) {
    node.appendChild(layer);
    layer.layoutPositioning = "ABSOLUTE";
    layer.x = 0;
    layer.y = y;
  }
  function shade(height) {
    const layer = frame("Shade", { dir: "column", w: DEVICES[device].width, h: height, align: "center", justify: "center" });
    layer.fills = [{ type: "SOLID", color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
    return layer;
  }
  function menuScreen(name) {
    const node = queueScreen(name, 0);
    showOnlyFirstView(node);
    placeOnTop(node, shade(DEVICES.phone.height), 0);
    placeOnTop(node, use("Phone menu"), 0);
    return node;
  }
  var evidence = (time, kind, title, fields) => frame(
    `Evidence: ${title}`,
    { dir: "column", gap: "2", w: "fill" },
    use("Timeline event", { Type: "Evidence", Time: time, Kind: kind, Event: title }, { w: "fill" }),
    frame("Fields", { w: "fill" }, frame("Indent", { w: 100, h: 1 }), frame("Values", { dir: "column", gap: "1", w: "fill" }, ...details(fields, "Code")))
  );
  var notesPanel = () => panel("Notes", [
    text("No notes yet.", "Body", "text-secondary"),
    use("Text area", isPhone() ? { "Show hint": false } : {}, { w: "fill" }),
    button("Save note")
  ]);
  var history = (...entries) => panel("History", entries.map(([action, who]) => frame(action, { dir: "column", w: "fill" }, text(action, "Body", "text", { w: "fill" }), text(who, "Small", "text-muted", { w: "fill" }))));
  function columns(left, right) {
    return frame(
      "Columns",
      { dir: rowOrColumn(), w: "fill", gap: "4" },
      frame("Main column", { dir: "column", gap: "4", w: "fill" }, ...left),
      frame("Side column", { dir: "column", gap: "4", w: isDesktop() ? 384 : "fill" }, ...right)
    );
  }
  var steps = (...items) => items.map((item, index) => frame(`Step ${index + 1}`, { w: "fill", gap: "2" }, text(`${index + 1}.`, "Body", "text-muted"), text(item, "Body", "text", { w: "fill" })));
  function alertNavigation() {
    const w = phoneFill();
    const place = [frame("Back", { w: "fill" }, backButton()), text("4 of 25 in this list", "Body", "text-secondary")];
    const neighbours = [button("Previous", "Quiet", "K", w), button("Next", "Quiet", "J", w)];
    const line2 = { w: "fill", gap: "2", align: "center" };
    return isPhone() ? frame("Navigation", { dir: "column", w: "fill" }, frame("Place", line2, ...place), frame("Neighbours", line2, ...neighbours)) : frame("Navigation", line2, ...place, ...neighbours);
  }
  function alertScreen(name, isClosed = false) {
    const node = screen(name, "Alert queue", [
      alertNavigation(),
      pageHeader(
        "LSASS memory read on SRV-DC02",
        [use("Severity badge", { Level: "Critical" }), use("Status", { Status: isClosed ? "Closed" : "In progress" }), text("ALT-10442", "Body", "text-secondary"), isClosed ? text("Outcome: False positive", "Body", "text-secondary") : text("Taken", "Body", "response-taken")],
        isClosed ? [button("Reopen", "Secondary", void 0, phoneFill())] : [button("Assign to me", "Secondary", "A", phoneFill()), button("Add to case", "Secondary", "E", phoneFill()), button("Close alert", "Primary", "C", phoneFill())]
      ),
      columns(
        [
          panel("What happened", [
            text("A process outside the security tool allow list read the memory of lsass.exe on SRV-DC02. Attackers do this to steal passwords and tickets.", "Body", "text", { w: "fill" })
          ]),
          panel(
            "Evidence timeline",
            [
              frame(
                "Events",
                { dir: "column", gap: "5", w: "fill" },
                evidence("15:39:53", "Sign-in", "svc-sql signed in with administrator rights", [["Account", "svc-sql"], ["Logon type", "10 (remote interactive)"], ["Source IP", "10.20.12.34"]]),
                evidence("15:40:58", "Process", "rundll32.exe opened lsass.exe", [["Process", "rundll32.exe"], ["PID", "5457"], ["Command line", "rundll32.exe comsvcs.dll, MiniDump"], ["Access mask", "0x1FFFFF"]]),
                evidence("15:41:16", "File", "Memory dump written to a temporary folder", [["Path", "C:\\Windows\\Temp\\f4f53aec.dmp"], ["Size", "40 MB"]]),
                use("Timeline event", { Type: "Alert raised", Time: "15:41:28", Event: 'Alert raised by the rule "Credential dumping from LSASS"' }, { w: "fill" })
              )
            ],
            { hasAction: true }
          )
        ],
        [
          panel("Next steps", steps("Confirm whether the tool is part of approved testing.", "Isolate the host if it is not.", "Reset passwords for accounts that signed in to this host today.")),
          panel("Details", details([["Assignee", "Mei Tanaka"], ["Case", "None"], ["Host", "SRV-DC02 (business critical)"], ["IP address", "10.10.1.11"], ["User", "svc-sql"], ["Received", "22 Dec 2026, 15:41"], ["Source", "Endpoint"], ["Rule", "Credential dumping from LSASS"], ["MITRE ATT&CK", "T1003.001 LSASS Memory"]])),
          notesPanel(),
          history(["Assigned to Mei Tanaka", "Mei Tanaka, 22 Dec 2026, 15:52"], ...isClosed ? [["Closed as false positive", "Asha Menon, 22 Dec 2026, 22:46"]] : [])
        ]
      )
    ]);
    if (!isClosed) return node;
    showOnlyFirstView(node);
    const { width, height } = DEVICES[device];
    const toast = use("Toast", { Message: "Closed ALT-10442 as false positive." }, isPhone() ? { w: width - 32 } : {});
    if (isPhone()) hideNested(toast, "Shortcut");
    placeOnTop(node, toast, height - toast.height - 16);
    toast.x = width - toast.width - 16;
    toast.constraints = { horizontal: "MAX", vertical: "MAX" };
    return node;
  }
  var closeContent = (subject) => [
    text(`Close ${subject}`, "Heading"),
    frame(
      "Outcomes",
      { dir: "column", gap: "2", w: "fill" },
      text("Outcome", "Small medium", "text-secondary"),
      ...[
        ["No", "True positive", "The activity was malicious or broke policy."],
        ["Yes", "False positive", "The rule was wrong. It counts towards rule tuning."],
        ["No", "Benign activity", "The rule was right, but the activity was expected."]
      ].map(([chosen, outcome, meaning], index) => {
        const option = use("Outcome", { Chosen: chosen, Outcome: outcome, Meaning: meaning }, { w: "fill" });
        setNested(option, "Key", { "Key name": String(index + 1) });
        if (isPhone()) hideNested(option, "Key");
        return option;
      })
    ),
    use("Text area", { Label: "Reason (optional)", Hint: isPhone() ? "Saved as a note." : "Saved as a note. Press Ctrl+Enter to close from here." }, { w: "fill" }),
    frame("Buttons", { w: "fill", gap: "2", justify: "end" }, button("Cancel"), button(`Close ${subject}`, "Primary"))
  ];
  var SHORTCUTS = [
    ["Everywhere", [["1", "Go to the dashboard"], ["2", "Go to the alert queue"], ["3", "Go to cases"], ["4", "Go to system"], ["?", "Show this list"]]],
    ["Alert queue", [["J", "Next alert, also \u2193"], ["K", "Previous alert, also \u2191"], ["Enter", "Open the highlighted alert"], ["X", "Select or clear the highlighted alert"], ["/", "Search. Enter goes to the results, Enter again opens one"]]],
    ["Queue and alert", [["A", "Assign to me"], ["E", "Add to a case"], ["C", "Close"], ["U", "Undo closing, while the message shows"]]],
    ["Alert", [["J", "Next alert from the queue"], ["K", "Previous alert from the queue"], ["N", "Write a note"], ["B", "Go back, also from a case"]]]
  ];
  var closeWindow = () => {
    const size = isPhone() ? 44 : 32;
    const node = use("Close button", {}, { w: size, h: size });
    node.name = "Close window";
    return node;
  };
  var shortcutRow = (key, action) => frame(`Key ${key}`, { w: "fill" }, frame("Key cell", { w: 56 }, use("Key", { "Key name": key })), text(action, "Body", "text", { w: "fill" }));
  function shortcutsPopup() {
    const { width, suffix } = DEVICES[device];
    const pad = isPhone() ? "4" : "5";
    const group = ([title, keys]) => frame(
      `Group: ${title}`,
      { dir: "column", gap: "2", pad: ["3", "4"], w: "fill", h: isPhone() ? void 0 : "fill", stroke: "border-subtle", radius: "medium" },
      frame("Title", { w: "fill", pad: ["1", 0], stroke: "border-subtle", sides: ["bottom"] }, text(title, "Body bold")),
      frame(
        "Keys",
        { dir: "column", gap: "1", w: "fill" },
        ...keys.map(([key, action]) => shortcutRow(key, action))
      )
    );
    const groups = SHORTCUTS.map(group);
    const list = frame(
      "Groups",
      { dir: "column", gap: "3", w: "fill", h: isPhone() ? "fill" : void 0 },
      ...isPhone() ? groups : [frame("Groups 1", { gap: "3", w: "fill" }, ...groups.slice(0, 2)), frame("Groups 2", { gap: "3", w: "fill" }, ...groups.slice(2))]
    );
    if (isPhone()) {
      list.clipsContent = true;
      list.overflowDirection = "VERTICAL";
    }
    const popup2 = frame(
      POPUPS.shortcuts + suffix,
      { dir: "column", w: Math.min(640, width - 32), h: isPhone() ? 620 : void 0, fill: "raised", stroke: "border-control", radius: "medium" },
      frame(
        "Title bar",
        { w: "fill", gap: "3", pad: ["3", pad], align: "center", stroke: "border-subtle", sides: ["bottom"] },
        frame(
          "Icon",
          { w: 40, h: 32, align: "center", justify: "center", stroke: "border-control", radius: "small" },
          icon("Keyboard", 24, 16, '<rect x="1" y="1" width="22" height="14" rx="2" fill="none" stroke="ink" stroke-width="1.5"/><path d="M5 5h1M9 5h1M14 5h1M18 5h1M5 8h1M9 8h1M14 8h1M18 8h1M7 11.5h10" fill="none" stroke="ink" stroke-width="1.5"/>', "text")
        ),
        text("Keyboard shortcuts", "Heading", "text", { w: "fill" }),
        closeWindow()
      ),
      frame(
        "Window content",
        { dir: "column", gap: "4", pad, w: "fill", h: isPhone() ? "fill" : void 0 },
        list,
        frame(
          "Footer",
          { w: "fill", gap: "3", align: "center", stroke: "border-subtle", sides: ["top"], pad: ["3", 0] },
          frame("Setting", { w: "fill" }, use("Checkbox", { Value: "On", Label: "Use single-key shortcuts" })),
          button("Done", "Primary")
        )
      )
    );
    popup2.clipsContent = true;
    return popup2;
  }
  function popup(name, content) {
    const { width, suffix } = DEVICES[device];
    const node = frame(
      name + suffix,
      { dir: "column", w: Math.min(512, width - 32), fill: "raised", stroke: "border-control", radius: "medium" },
      frame("Window content", { dir: "column", gap: "4", pad: isPhone() ? "4" : "5", w: "fill" }, ...content)
    );
    node.clipsContent = true;
    return node;
  }
  var caseContent = (subject, title = QUEUE[0].title) => [
    text(`Add ${subject} to a case`, "Heading"),
    use("Menu", { Label: "Case", Value: "Open a new case" }, { w: "fill" }),
    use("Text field", { State: "Filled", Label: "Case title", Value: title }, { w: "fill" }),
    frame("Buttons", { w: "fill", gap: "2", justify: "end" }, button("Cancel", "Secondary", void 0, phoneFill()), button("Open case", "Primary", void 0, phoneFill()))
  ];
  var POPUP_BUILDERS = {
    [POPUPS.shortcuts]: shortcutsPopup,
    [POPUPS.addOne]: () => popup(POPUPS.addOne, caseContent("ALT-10460")),
    [POPUPS.addSelected]: () => popup(POPUPS.addSelected, caseContent("3 alerts")),
    [POPUPS.closeOne]: () => popup(POPUPS.closeOne, closeContent("ALT-10460")),
    [POPUPS.closeSelected]: () => popup(POPUPS.closeSelected, closeContent("3 alerts")),
    [POPUPS.addOpened]: () => popup(POPUPS.addOpened, caseContent("ALT-10442", "LSASS memory read on SRV-DC02")),
    [POPUPS.closeOpened]: () => popup(POPUPS.closeOpened, closeContent("ALT-10442")),
    [POPUPS.scenario]: () => popup(POPUPS.scenario, [
      text("Scenario", "Heading"),
      frame("Options", { dir: "column", gap: "2", w: "fill" }, ...Object.values(scenarioLabels).map((label) => use("Menu option", { Option: label }, { w: "fill" })))
    ])
  };
  var columnName = (label) => text(label, "Body bold", "text", { w: "fill" });
  function table(headings, rows, widths) {
    const line2 = (name, cells, fill) => frame(name, { w: "fill", pad: ["2", 0], align: "center", stroke: "border-subtle", sides: ["bottom"], fill }, ...cells.map((cell2, index) => frame("Cell", { w: widths[index], pad: [0, "3"] }, cell2)));
    return frame(
      "Table",
      { dir: "column", w: "fill" },
      line2("Column names", headings.map(columnName), "raised"),
      ...rows.map((cells, index) => line2(`Row ${index + 1}`, cells.map((cell2) => typeof cell2 === "string" ? text(cell2, "Body", "text", { w: "fill" }) : cell2)))
    );
  }
  var chartBar = (width, height) => {
    const node = use("Chart bar", {}, { w: width, h: height });
    node.name = "Bar";
    return node;
  };
  var link = (label) => text(label, "Body", "accent", { underline: true });
  function phoneBarChart(hours) {
    return frame(
      "Bar chart",
      { dir: "column", w: "fill", gap: "1" },
      frame(
        "Bars",
        { w: "fill", gap: "1", align: "end" },
        ...hours.map(
          ([hour, count]) => frame(hour, { dir: "column", gap: "1", w: "fill", align: "center" }, text(String(count), "Caption", "text-secondary"), chartBar(16, count * 12))
        )
      ),
      frame("Hours", { w: "fill" }, ...hours.filter((_, index) => index % 2 === 0).map(([hour]) => text(hour, "Caption", "text-muted", { w: "fill" })))
    );
  }
  function barChart() {
    const hours = [["11:00", 1], ["12:00", 5], ["13:00", 2], ["14:00", 6], ["15:00", 9], ["16:00", 9], ["17:00", 11], ["18:00", 8], ["19:00", 5], ["20:00", 7], ["21:00", 11], ["22:00", 3]];
    if (isPhone()) return phoneBarChart(hours);
    return frame(
      "Bar chart",
      { w: "fill", gap: "2", align: "end" },
      ...hours.map(
        ([hour, count]) => frame(
          hour,
          { dir: "column", gap: "1", w: "fill", align: "center" },
          text(String(count), "Caption", "text-secondary"),
          chartBar(32, count * 12),
          text(hour, "Caption", "text-muted")
        )
      )
    );
  }
  function dashboardScreen(name) {
    const tile = (needsAction, label, value, detail) => {
      const node = use("Number tile", __spreadValues({ "Needs action": needsAction ? "Yes" : "No", Label: label, Number: value }, detail ? { Detail: detail } : { "Show detail": false }), { w: "fill", h: isPhone() ? 136 : 112 });
      if (detail === "See the queue") setTextColor(node, "Detail", "accent", { underline: true });
      return node;
    };
    const tiles = [
      tile(true, "Overdue", "28", "Not taken within the response target"),
      tile(false, "Open", "120", "See the queue"),
      tile(false, "Received this shift", "3"),
      tile(false, "Closed this shift", "7"),
      tile(false, "Typical time to take an alert", "47 min", "Median for this shift")
    ];
    const tileRows = { desktop: [5], large: [5], tablet: [2, 3], phone: [1, 2, 2] }[device];
    const side = isDesktop() ? 544 : "fill";
    const severities = [["Critical", "4"], ["High", "20"], ["Medium", "45"], ["Low", "32"], ["Info", "19"]];
    return screen(name, "Dashboard", [
      pageHeader("Shift dashboard", [text("Night shift, 22:00 to 06:00", "Body", "text-secondary")], [button("Copy handover", "Secondary", void 0, phoneFill())]),
      frame(
        "Numbers",
        { dir: "column", w: "fill", gap: "4" },
        ...tileRows.map((size, index) => {
          const start = tileRows.slice(0, index).reduce((sum, count) => sum + count, 0);
          return frame(`Numbers ${index + 1}`, { w: "fill", gap: "4" }, ...tiles.slice(start, start + size));
        })
      ),
      panel("Take these first", [
        frame(
          "Alerts",
          { dir: "column", w: "fill" },
          ...smallTableHeader(),
          ...QUEUE.filter((row) => row.status === "New").map((row) => alertRow2(row, "No checkbox"))
        )
      ]),
      frame(
        "Charts",
        { dir: rowOrColumn(), w: "fill", gap: "4" },
        panel("Alerts received per hour", [barChart()]),
        panel("Open by severity", [table(["Severity", "Open"], severities.map(([level, count]) => [use("Severity badge", { Level: level }), link(count)]), ["fill", 120])], { w: side })
      ),
      frame(
        "Lists",
        { dir: rowOrColumn(), w: "fill", gap: "4" },
        panel("Rules to tune", [
          table(["Rule", "False positives"], [["Repeated failed sign-ins", "82% (72 of 88)"], ["Encoded PowerShell command", "77% (36 of 47)"], ["Internal port scan", "68% (26 of 38)"]].map(([rule, share]) => [text(rule, "Body medium", "text", { w: "fill" }), share]), ["fill", isPhone() ? 136 : 200])
        ]),
        panel("Workload", [
          table(["Analyst", "Open", "Closed this shift"], [["Asha Menon", "15", "2"], ["Daniel Okafor", "18", "2"], ["Mei Tanaka", "12", "1"]].map(([analyst, open, closed]) => [link(analyst), open, closed]), ["fill", isPhone() ? 72 : 100, isPhone() ? 112 : 160])
        ], { w: side })
      )
    ]);
  }
  function caseCard([level, title, id, status, alerts, owner, opened]) {
    const fact = (label, value) => frame(label, { dir: "column", w: "fill" }, text(label, "Small", "text-muted"), text(value, "Body", "text", { w: "fill" }));
    const facts = [fact("Alerts", alerts), fact("Owner", owner), fact("Opened", opened)];
    return frame(
      `Case: ${id}`,
      { dir: "column", w: "fill", pad: "3", gap: "2", stroke: "border-subtle", sides: ["bottom"] },
      frame("Top line", { w: "fill", align: "center" }, frame("Severity", { w: "fill" }, use("Severity badge", { Level: level })), use("Status", { Status: status })),
      frame("Case", { dir: "column", w: "fill" }, text(title, "Body medium", "text", { w: "fill" }), text(id, "Small", "text-secondary")),
      ...isPhone() ? [frame("Facts 1", { w: "fill", gap: "3" }, ...facts.slice(0, 2)), facts[2]] : [frame("Facts", { w: "fill", gap: "3" }, ...facts)]
    );
  }
  function casesScreen(name) {
    const cases = [
      ["Medium", "Phishing campaign using new domains", "CASE-202", "Open", "4", "Rohan Das", "22 Dec 2026, 22:22"],
      ["High", "Password spray on the sign-in portal", "CASE-203", "Contained", "4", "Sofia Alvarez", "22 Dec 2026, 22:22"],
      ["Critical", "Suspected ransomware on user workstations", "CASE-201", "Open", "3", "Mei Tanaka", "22 Dec 2026, 17:40"],
      ["High", "Public storage bucket review", "CASE-204", "Closed", "3", "Mei Tanaka", "22 Dec 2026, 16:11"]
    ];
    return screen(name, "Cases", [
      pageHeader("Cases", [text("3 cases not closed", "Body", "text-secondary")]),
      frame(
        "Cases",
        { dir: "column", w: "fill", fill: "surface", stroke: "border-subtle", radius: "medium" },
        ...isDesktop() ? [table(
          ["Severity", "Case", "Status", "Alerts", "Owner", "Opened"],
          cases.map(([level, title, id, status, alerts, owner, opened]) => [
            use("Severity badge", { Level: level }),
            frame("Case", { dir: "column" }, text(title, "Body medium"), text(id, "Small", "text-secondary")),
            use("Status", { Status: status }),
            alerts,
            owner,
            opened
          ]),
          [120, "fill", 160, 100, 180, 200]
        )] : cases.map(caseCard)
      )
    ]);
  }
  var caseHeader = () => pageHeader(
    "Phishing campaign using new domains",
    [use("Severity badge", { Level: "Medium" }), use("Status", { Status: "Open" }), text("CASE-202", "Body", "text-secondary")],
    [use("Menu", { Label: "Case status", Value: "Open" }, { w: phoneFill() })],
    backButton()
  );
  function caseScreen(name) {
    const task = (label, isDone) => use("Checkbox", { Value: isDone ? "On" : "Off", Label: label });
    const tableHeader = smallTableHeader();
    tableHeader.forEach(nameAlertStatus);
    return screen(name, "Cases", [
      caseHeader(),
      panel(`Alerts in this case (${CASE_ALERTS.length})`, [
        caseHint(),
        frame("Alerts", { dir: "column", w: "fill" }, ...tableHeader, ...CASE_ALERTS.map((row) => alertRow2(row, "No checkbox")))
      ]),
      columns(
        [panel("Summary", [text("Messages about invoices and shared documents point to domains registered this week.", "Body", "text", { w: "fill" })]), notesPanel()],
        [
          panel("Tasks", [task("Confirm the scope: affected hosts and users", true), task("Contain the affected accounts and hosts", false), task("Record the cause and the outcome", false)]),
          panel("Details", details([["Owner", "Rohan Das"], ["Opened", "22 Dec 2026, 22:22"], ["Closed", "Not closed"], ["Hosts", "WS-FIN-004, WS-FIN-029, WS-LEGAL-033, WS-OPS-037"], ["Users", "c.nguyen, i.mukherjee, l.costa, r.kapoor"]])),
          history(["Opened the case", "Rohan Das, 22 Dec 2026, 22:22"])
        ]
      )
    ]);
  }
  var dropArea = () => isPhone() ? frame(
    "Drop area",
    { w: "fill", gap: "3", pad: "3", align: "center", justify: "center", stroke: "border-control", dashed: true, radius: "medium" },
    icon("File", 28, 32, FILE_ICON, "text-secondary"),
    text("Choose a JSON file", "Body", "accent", { underline: true })
  ) : use("Drop area", {}, { w: "fill", h: isDesktop() ? "fill" : void 0 });
  function systemScreen(name) {
    const paragraph = (value) => text(value, "Body", "text", { w: "fill" });
    const h = isDesktop() ? "fill" : void 0;
    return screen(name, "System", [
      pageHeader("System", []),
      frame(
        "Row 1",
        { dir: rowOrColumn(), w: "fill", gap: "4" },
        panel("Alert service", details([["State", "Running"], ["Version", "1.0.0"], ["Runs in", "Local server"], ["Started", "22 Dec 2026, 22:46"], ["Alerts stored", "500"], ["Cases stored", "4"]])),
        panel("Import alerts", [paragraph("Add alerts from a JSON file. Each alert needs a title, severity, source, host and createdAt time. The file examples/new-alerts.json shows the format."), dropArea()], { h })
      ),
      frame(
        "Row 2",
        { dir: rowOrColumn(), w: "fill", gap: "4" },
        panel("Test scenarios", [paragraph("Make the alert service behave differently to see the loading, empty and error states of every screen."), use("Menu", { Label: "Scenario", Value: "Normal" })]),
        panel("Sample data", [paragraph("Go back to the original 500 alerts. The newest alert will be two minutes old."), ...h ? [frame("Space", { w: "fill", h })] : [], button("Reset sample data")], { h })
      )
    ]);
  }
  function stateScreen(name, banner, content) {
    return screen(name, "Alert queue", [pageHeader("Alert queue", []), filters(), ...content], banner);
  }
  var closedAlertScreen = () => alertScreen(CLOSED_ALERT, true);
  function createDeviceScreens() {
    return [
      queueScreen("01 Alert queue", 0),
      queueScreen("02 Alert queue, three selected", 3),
      alertScreen("03 Alert detail"),
      closedAlertScreen(),
      dashboardScreen("05 Shift dashboard"),
      casesScreen("06 Cases"),
      caseScreen("07 Case detail"),
      systemScreen("08 System"),
      stateScreen("09 Loading", "Slow (loading states)", [
        frame("Loading lines", { dir: "column", gap: "3", w: "fill" }, ...Array.from({ length: 12 }, () => use("Loading line", {}, { w: "fill" })))
      ]),
      stateScreen("10 Empty", "No data (empty states)", [
        use("State message", { Type: "Empty", Title: "The queue is clear", Explanation: "There are no open alerts. New ones appear here within 30 seconds of arriving.", "Show action": false }, { w: isDesktop() ? 640 : "fill" })
      ]),
      stateScreen("11 Error", "Failing (error states)", [
        use("State message", { Type: "Error", Title: "The alert queue could not be loaded", Explanation: "The alert service is not responding (test scenario)." }, { w: isDesktop() ? 640 : "fill" })
      ]),
      ...isPhone() ? [menuScreen("12 Menu")] : [],
      ...popupsFor(device).map(([, build]) => build())
    ];
  }
  async function applyScale(name, screens) {
    const { scale } = __spreadValues({ scale: 1 }, DEVICES[name]);
    if (scale !== 1) {
      await finishPending();
      for (const node of screens) {
        node.rescale(scale);
        if (node.type === "FRAME" && node.minHeight !== null) node.minHeight = DEVICES[name].height * scale;
      }
    }
    return scale;
  }
  function scrollInside(node, name) {
    const { height, scale } = __spreadValues({ scale: 1 }, DEVICES[name]);
    if (node.overflowDirection === "VERTICAL" || node.findOne((layer) => layer.name === SCROLLING) || node.children.some((layer) => layer.name === "Phone menu")) return false;
    const inPlace = node.children.filter((layer) => "layoutPositioning" in layer && layer.layoutPositioning === "ABSOLUTE");
    const actions = inPlace.find((layer) => layer.name === "Actions for alerts");
    const content = node.children.find((layer) => layer.name === "Content");
    if (actions && (content == null ? void 0 : content.type) === "FRAME") content.paddingBottom += actions.height;
    const bar = node.children.find((layer) => layer.name === "Top bar phone");
    if ((bar == null ? void 0 : bar.type) === "INSTANCE") {
      const barHeight = bar.height;
      node.appendChild(bar);
      bar.layoutPositioning = "ABSOLUTE";
      bar.x = 0;
      bar.y = 0;
      bar.resize(node.width, barHeight);
      bar.constraints = { horizontal: "STRETCH", vertical: "MIN" };
      node.paddingTop = barHeight;
      inPlace.push(bar);
    }
    node.layoutSizingVertical = "FIXED";
    node.resize(node.width, height * scale);
    node.clipsContent = true;
    node.overflowDirection = "VERTICAL";
    node.numberOfFixedChildren = inPlace.length;
    return true;
  }
  async function scrollLastPart(node, name) {
    const isQueue = /^0[12] /.test(node.name);
    if (name === "phone" || !(isQueue || node.name.startsWith("05 ")) || node.findOne((layer) => layer.name === SCROLLING)) return false;
    const content = node.children.find((layer) => layer.name === "Content");
    const parent = isQueue && (content == null ? void 0 : content.type) === "FRAME" ? content.children.find((layer) => layer.name === "Queue") : content;
    if ((content == null ? void 0 : content.type) !== "FRAME" || (parent == null ? void 0 : parent.type) !== "FRAME") return false;
    const isAbove = (layer) => isQueue ? !/^Alert (row|card)$/.test(layer.name) : /^(Page header|Numbers)$/.test(layer.name);
    const moving = parent.children.filter((layer) => !isAbove(layer));
    if (moving.length === 0) return false;
    device = name;
    const more = isQueue ? MORE_QUEUE.map((row) => alertRow2(row, "Default")) : [];
    const list = frame(SCROLLING, { dir: "column", gap: isQueue ? 0 : "4" });
    await applyScale(name, [list, ...more]);
    device = "desktop";
    parent.insertChild(parent.children.indexOf(moving[0]), list);
    list.layoutSizingHorizontal = "FILL";
    for (const layer of [...moving, ...more]) {
      list.appendChild(layer);
      if ("layoutSizingHorizontal" in layer) layer.layoutSizingHorizontal = "FILL";
    }
    for (const layer of /* @__PURE__ */ new Set([content, parent, list])) layer.layoutSizingVertical = "FILL";
    list.clipsContent = true;
    list.overflowDirection = "VERTICAL";
    node.overflowDirection = "NONE";
    return true;
  }
  async function centreMessage(node, name) {
    const content = node.children.find((layer) => layer.name === "Content");
    const message = (content == null ? void 0 : content.type) === "FRAME" ? content.children.find((layer) => layer.name === "State message") : void 0;
    if ((content == null ? void 0 : content.type) !== "FRAME" || (message == null ? void 0 : message.type) !== "INSTANCE") return false;
    const middle = frame("Middle", { dir: "column", align: "center", justify: "center" });
    content.insertChild(content.children.indexOf(message), middle);
    middle.layoutSizingHorizontal = "FILL";
    middle.appendChild(message);
    if (name === "phone") message.layoutSizingHorizontal = "FILL";
    else {
      const { scale } = __spreadValues({ scale: 1 }, DEVICES[name]);
      message.layoutSizingHorizontal = "FIXED";
      message.resize(640 * scale, message.height);
      message.layoutSizingVertical = "HUG";
    }
    content.layoutSizingVertical = "FILL";
    middle.layoutSizingVertical = "FILL";
    return true;
  }
  function showNextPanels(node, name) {
    if (!node.name.startsWith("05 ") || name !== "desktop" && name !== "large") return false;
    const { scale } = __spreadValues({ scale: 1 }, DEVICES[name]);
    const content = node.children.find((layer) => layer.name === "Content");
    const list = (content == null ? void 0 : content.type) === "FRAME" ? content.children.find((layer) => layer.name === SCROLLING) : void 0;
    if ((content == null ? void 0 : content.type) !== "FRAME" || (list == null ? void 0 : list.type) !== "FRAME" || list.children.some((layer) => layer.name === END_SPACE)) return false;
    list.paddingBottom = 0;
    const space = frame(END_SPACE, { h: 8 });
    list.appendChild(space);
    space.layoutSizingHorizontal = "FILL";
    space.resize(space.width, 24 * scale - list.itemSpacing);
    content.setBoundVariable("paddingBottom", null);
    content.paddingBottom = 0;
    for (const tile of content.findAll((layer) => layer.name === "Number tile")) {
      if (tile.type === "INSTANCE") tile.resize(tile.width, 104 * scale);
    }
    return true;
  }
  function fitHeight(node, name) {
    const { height, scale } = __spreadValues({ scale: 1 }, DEVICES[name]);
    if (Math.abs(height * scale - node.height) < 1) return false;
    node.minHeight = height * scale;
    node.resize(node.width, height * scale);
    for (const layer of node.children) if (layer.name === "Toast") layer.y = (height - 16) * scale - layer.height;
    return true;
  }
  async function fixScrolling(page) {
    let count = 0;
    let centred = 0;
    let resized = 0;
    let spaced = 0;
    for (const node of page.children) {
      if (node.type !== "FRAME" || !/^\d\d /.test(node.name)) continue;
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
  function updateComponents(page) {
    var _a, _b, _c, _d, _e, _f, _g;
    const all = page.children.find((node) => node.type === "FRAME" && node.name === "Components");
    if (!all) throw new Error('The frame "Components" was renamed or deleted.');
    const find = (name) => all.children.find((node) => node.type === "FRAME" && node.name === name);
    const setIn = (name) => {
      var _a2;
      return (_a2 = find(name)) == null ? void 0 : _a2.children.find((node) => node.type === "COMPONENT_SET");
    };
    let count = 0;
    const add = (create, old, after) => {
      const node = create();
      const beside = old != null ? old : after;
      all.insertChild(beside ? all.children.indexOf(beside) + 1 : all.children.length, section(node.name, node.description, node));
      old == null ? void 0 : old.remove();
      count += 1;
    };
    if (!setIn("Back button")) add(createBackButton, find("Back button"), find("Button"));
    if (!((_a = setIn("Toast")) == null ? void 0 : _a.findOne((layer) => layer.name === "Undo"))) add(createToast, find("Toast"));
    for (const [name, create] of Object.entries({ "Close button": createCloseButton, "Chart bar": createChartBar, "Drop area": createDropArea, "Menu option": createMenuOption })) {
      if (!find(name)) add(create);
    }
    if (!setIn("Page number")) add(createPageNumber, void 0, find("Filter option"));
    const pageNumbers2 = (_b = find("Page numbers")) == null ? void 0 : _b.children.find((node) => node.type === "COMPONENT");
    if (pageNumbers2 && !pageNumbers2.children.some((layer) => layer.name === "Pages")) {
      for (const old of pageNumbers2.children.filter((layer) => layer.type === "INSTANCE")) old.remove();
      pageNumbers2.appendChild(pageList());
      count += 1;
    }
    const message = setIn("State message");
    for (const [id, { defaultValue }] of Object.entries((_c = message == null ? void 0 : message.componentPropertyDefinitions) != null ? _c : {})) {
      const sample = EMPTY_SAMPLE[id.split("#")[0]];
      if (message && sample && (defaultValue === "No alerts match these filters" || defaultValue === "Remove a filter or search for something else.")) {
        message.editComponentProperty(id, { defaultValue: sample });
        count += 1;
      }
    }
    for (const layer of (_d = message == null ? void 0 : message.findAll((node) => node.type === "INSTANCE" && node.name === "Button")) != null ? _d : []) {
      const instance = layer;
      const [id] = (_e = Object.entries(instance.componentProperties).find(([, { value }]) => value === "Clear filters")) != null ? _e : [];
      if (id) instance.setProperties({ [id]: "Go to the alert queue" });
    }
    for (const variant of (_g = (_f = setIn("State message")) == null ? void 0 : _f.children) != null ? _g : []) {
      if (variant.type !== "COMPONENT" || variant.counterAxisAlignItems === "CENTER") continue;
      variant.counterAxisAlignItems = "CENTER";
      for (const layer of variant.children) if (layer.type === "TEXT") layer.textAlignHorizontal = "CENTER";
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
  async function useHoverComponents(page) {
    var _a;
    let count = 0;
    const replace = async (old, next) => {
      const { parent } = old;
      if (!parent || !("insertChild" in parent) || !("layoutSizingHorizontal" in old)) return;
      const { layoutSizingHorizontal, layoutSizingVertical } = old;
      await applyScale(device, [next]);
      parent.insertChild(parent.children.indexOf(old), next);
      if (layoutSizingHorizontal === "FILL") next.layoutSizingHorizontal = "FILL";
      if (layoutSizingVertical === "FILL") next.layoutSizingVertical = "FILL";
      old.remove();
      count += 1;
    };
    for (const name of Object.keys(DEVICES)) {
      device = name;
      const { scale } = __spreadValues({ scale: 1 }, DEVICES[name]);
      const layers = (screenName, layerName) => {
        const node = page.children.find((child) => child.name === screenName + DEVICES[name].suffix);
        return (node == null ? void 0 : node.type) === "FRAME" ? node.findAll((layer) => layer.name === layerName) : [];
      };
      for (const screenName of ["03 Alert detail", CLOSED_ALERT, "07 Case detail"]) {
        for (const layer of layers(screenName, "Back button")) {
          const main = layer.type === "INSTANCE" ? await layer.getMainComponentAsync() : null;
          if (((_a = main == null ? void 0 : main.parent) == null ? void 0 : _a.type) !== "COMPONENT_SET") await replace(layer, backButton());
        }
      }
      const plain = (screenName, layerName) => layers(screenName, layerName).filter((layer) => layer.type === "FRAME");
      for (const layer of plain(POPUPS.shortcuts, "Close window")) await replace(layer, closeWindow());
      for (const layer of plain("05 Shift dashboard", "Bar chart").flatMap((chart) => chart.findAll((bar) => bar.type === "FRAME" && bar.name === "Bar"))) {
        await replace(layer, chartBar(layer.width / scale, layer.height / scale));
      }
      if (!isPhone()) for (const layer of plain("08 System", "Drop area")) await replace(layer, dropArea());
    }
    device = "desktop";
    return count;
  }
  function updatePhonePages(page) {
    let count = 0;
    for (const node of page.children) {
      if (node.type !== "FRAME" || deviceOf(node.name) !== "phone") continue;
      for (const old of node.findAll((layer) => {
        var _a;
        return layer.name === "Buttons" && ((_a = layer.parent) == null ? void 0 : _a.name) === "Page numbers";
      })) {
        const parent = old.parent;
        const pages = pageList(true);
        parent.insertChild(parent.children.indexOf(old), pages);
        pages.layoutSizingHorizontal = "FILL";
        old.remove();
        count += 1;
      }
    }
    return count;
  }
  function updateSmallHeadings(page) {
    let count = 0;
    for (const node of page.children) {
      if (node.type !== "FRAME") continue;
      for (const heading of node.findAll((layer) => layer.name === "Select all")) {
        if (heading.type !== "FRAME" || !Array.isArray(heading.fills) || heading.fills.length > 0) continue;
        heading.fills = [paint("raised")];
        for (const checkbox of heading.children) if (checkbox.type === "INSTANCE") makeLabelBold(checkbox);
        count += 1;
      }
      const rules = node.findOne((layer) => layer.name === "Panel: Rules to tune");
      const rows = (rules == null ? void 0 : rules.type) === "FRAME" ? rules.findAll((layer) => /^Row \d+$/.test(layer.name)) : [];
      for (const row of rows) {
        const name = row.type === "FRAME" ? row.findOne((layer) => layer.type === "TEXT") : null;
        if ((name == null ? void 0 : name.type) !== "TEXT" || name.fontName === figma.mixed || name.fontName.style !== "Regular") continue;
        if (deviceOf(node.name) === "large") name.fontName = { family: name.fontName.family, style: "Medium" };
        else restyle(name, "Body medium", "text");
        count += 1;
      }
    }
    return count;
  }
  async function updateTableHeaders(components, page) {
    let count = 0;
    const set = components.findOne((node) => node.type === "COMPONENT_SET" && node.name === "Table header");
    for (const variant of (set == null ? void 0 : set.type) === "COMPONENT_SET" ? set.children : []) {
      if (variant.type !== "COMPONENT" || !Array.isArray(variant.fills) || variant.fills.length > 0) continue;
      variant.fills = [paint("raised")];
      for (const cell2 of variant.children) {
        if (cell2.type === "FRAME") {
          for (const label of cell2.children) if (label.type === "TEXT") restyle(label, "Body bold", "text");
        }
      }
      count += 1;
    }
    for (const name of Object.keys(DEVICES)) {
      const nodes = page.children.filter((node) => node.type === "FRAME" && deviceOf(node.name) === name);
      const headers = nodes.flatMap((node) => node.findAll((layer) => {
        var _a;
        return layer.name === "Header" && ((_a = layer.parent) == null ? void 0 : _a.name) === "Table";
      }));
      for (const header of headers) {
        if (header.type !== "FRAME") continue;
        header.name = "Column names";
        header.fills = [paint("raised")];
        for (const cell2 of header.children) {
          const old = cell2.type === "FRAME" ? cell2.children[0] : void 0;
          if (cell2.type !== "FRAME" || (old == null ? void 0 : old.type) !== "TEXT") continue;
          const next = columnName(old.characters);
          await applyScale(name, [next]);
          old.remove();
          cell2.appendChild(next);
          next.textAutoResize = "HEIGHT";
          next.layoutSizingHorizontal = "FILL";
        }
        count += 1;
      }
    }
    return count;
  }
  async function updateScreens(page) {
    var _a;
    let count = 0;
    for (const name of Object.keys(DEVICES)) {
      device = name;
      const find = (screenName) => {
        const node = page.children.find((child) => child.name === screenName + DEVICES[name].suffix);
        return (node == null ? void 0 : node.type) === "FRAME" ? node.children.find((layer) => layer.type === "FRAME" && layer.name === "Content") : void 0;
      };
      const has = (content, layerName) => content.findOne((layer) => layer.name === layerName) !== null;
      const alert = find("03 Alert detail");
      const oldBack = alert == null ? void 0 : alert.findOne((layer) => layer.name === "Back" && layer.type === "FRAME");
      if (alert && (oldBack == null ? void 0 : oldBack.type) === "FRAME" && !has(alert, "Back button")) {
        const back = backButton();
        await applyScale(name, [back]);
        oldBack.children.forEach((layer) => layer.remove());
        oldBack.appendChild(back);
        count += 1;
      }
      const item = find("07 Case detail");
      if (!item) continue;
      let isChanged = false;
      const oldHeader = item.children.find((layer) => layer.name === "Page header");
      if (oldHeader && !has(item, "Back button")) {
        const header = caseHeader();
        await applyScale(name, [header]);
        item.insertChild(item.children.indexOf(oldHeader), header);
        header.layoutSizingHorizontal = "FILL";
        oldHeader.remove();
        (_a = item.children.find((layer) => layer.name === "Navigation")) == null ? void 0 : _a.remove();
        isChanged = true;
      }
      const alerts = item.children.find((layer) => layer.name.startsWith("Panel: Alerts in this case"));
      if ((alerts == null ? void 0 : alerts.type) === "FRAME" && !alerts.children.some((layer) => layer.name === "Hint")) {
        const hint = caseHint();
        await applyScale(name, [hint]);
        alerts.insertChild(1, hint);
        hint.textAutoResize = "HEIGHT";
        hint.layoutSizingHorizontal = "FILL";
        isChanged = true;
      }
      const tableHeader = item.findOne((layer) => layer.name === "Table header");
      if (tableHeader && nameAlertStatus(tableHeader)) isChanged = true;
      if (isChanged) count += 1;
    }
    device = "desktop";
    return count;
  }
  async function updateShortcuts(page) {
    let count = 0;
    for (const name of Object.keys(DEVICES)) {
      device = name;
      const popup2 = page.children.find((node) => node.name === POPUPS.shortcuts + DEVICES[name].suffix);
      if ((popup2 == null ? void 0 : popup2.type) !== "FRAME") continue;
      for (const [title, keys] of SHORTCUTS) {
        const group = popup2.findOne((layer) => layer.name === `Group: ${title}`);
        const list = (group == null ? void 0 : group.type) === "FRAME" ? group.children.find((layer) => layer.name === "Keys") : void 0;
        if ((list == null ? void 0 : list.type) !== "FRAME") continue;
        for (const [index, [key, action]] of keys.entries()) {
          const row = list.children.find((layer) => layer.name === `Key ${key}`);
          if (!row) {
            const added = shortcutRow(key, action);
            await applyScale(name, [added]);
            list.insertChild(index, added);
            added.layoutSizingHorizontal = "FILL";
            count += 1;
            continue;
          }
          const label = row.type === "FRAME" ? row.children.find((layer) => layer.type === "TEXT") : void 0;
          if ((label == null ? void 0 : label.type) !== "TEXT" || label.characters === action) continue;
          label.characters = action;
          count += 1;
        }
      }
    }
    device = "desktop";
    return count;
  }
  var laterScreens = (name) => [[CLOSED_ALERT, closedAlertScreen], ...popupsFor(name)];
  var popupsFor = (name) => Object.entries(POPUP_BUILDERS).filter(([popup2]) => name !== "phone" || popup2 !== POPUPS.closeOne && popup2 !== POPUPS.addOne);
  async function addMissingScreens(page) {
    const added = [];
    const replaced = [];
    for (const name of Object.keys(DEVICES)) {
      const { suffix } = DEVICES[name];
      const last = page.children.find((node) => node.name === "11 Error" + suffix);
      if (!last) continue;
      device = name;
      const old = page.children.filter((node) => OLD_SCREENS.some((screen2) => node.name === screen2 + suffix));
      replaced.push(...old);
      for (const [screenName, build] of laterScreens(name)) {
        if (page.children.some((node2) => node2.name === screenName + suffix)) continue;
        const others = page.children.filter((node2) => !old.includes(node2));
        const node = build();
        await applyScale(name, [node]);
        const inTheWay = others.filter((other) => other.y < last.y + node.height && other.y + other.height > last.y);
        node.x = Math.max(...inTheWay.map((other) => other.x + other.width)) + 160;
        node.y = last.y;
        added.push(node);
      }
    }
    device = "desktop";
    for (const node of replaced) node.remove();
    return { added, removed: replaced.length };
  }
  function copyPopupBackground(page) {
    let count = 0;
    for (const { suffix } of Object.values(DEVICES)) {
      const find = (name) => page.children.find((node) => node.type === "FRAME" && node.name === name + suffix);
      const source = find(POPUPS.shortcuts);
      if (!source || source.overlayBackground.type === "NONE") continue;
      for (const name of Object.values(POPUPS)) {
        const popup2 = find(name);
        if (!popup2 || popup2.overlayBackground.type !== "NONE") continue;
        const copy = source.clone();
        if (copy.overlayBackground.type === "NONE") {
          copy.remove();
          return count;
        }
        for (const child of [...copy.children]) child.remove();
        copy.name = popup2.name;
        copy.resize(popup2.width, popup2.height);
        for (const child of [...popup2.children]) {
          copy.appendChild(child);
          if ("layoutSizingHorizontal" in child) child.layoutSizingHorizontal = "FILL";
        }
        copy.layoutSizingVertical = "HUG";
        copy.x = popup2.x;
        copy.y = popup2.y;
        popup2.remove();
        count += 1;
      }
    }
    return count;
  }
  async function createScreens() {
    const all = [];
    let y = 0;
    for (const name of Object.keys(DEVICES)) {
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
    device = "desktop";
    return all;
  }
  function documentPage(title, intro, sections) {
    const page = frame(
      title,
      { dir: "column", gap: "6", pad: "6", fill: "canvas" },
      text(title, "Figure"),
      text(intro, "Body", "text-secondary", { w: 720 }),
      ...sections
    );
    return page;
  }
  function section(title, description, ...children) {
    return frame(title, { dir: "column", gap: "3" }, text(title, "Heading"), ...description ? [text(description, "Body", "text-secondary", { w: 720 })] : [], ...children);
  }
  function swatch(name, hex) {
    const box = frame("Colour", { w: 152, h: 56, radius: "small", stroke: "border-control" });
    box.fills = [paint(name)];
    return frame(name, { dir: "column", gap: "1", w: 152 }, box, text(name, "Small medium"), text(hex, "Caption", "text-muted"));
  }

  // scripts/figma/plugin/connect.ts
  var FLOWS = [
    { suffix: "", flow: "Laptop, 1440" },
    { suffix: ", 1920", flow: "Large monitor, 1920" },
    { suffix: ", tablet", flow: "Tablet" },
    { suffix: ", phone", flow: "Phone" }
  ];
  var PAGES = {
    Dashboard: "05 Shift dashboard",
    "Alert queue": "01 Alert queue",
    Cases: "06 Cases",
    System: "08 System"
  };
  var CLOSE_POPUP = "close";
  var labels = (node) => {
    if (node.type === "TEXT") return [node.characters];
    return "findAll" in node ? node.findAll((layer) => layer.type === "TEXT").map((layer) => layer.characters) : [];
  };
  var named = (...names) => (layer) => names.includes(layer.name);
  async function hoverReactions(layer) {
    var _a, _b;
    if (layer.type !== "INSTANCE") return [];
    const isHover = ({ trigger }) => (trigger == null ? void 0 : trigger.type) === "ON_HOVER";
    const own = layer.reactions.filter(isHover);
    return own.length > 0 ? own : (_b = (_a = await layer.getMainComponentAsync()) == null ? void 0 : _a.reactions.filter(isHover)) != null ? _b : [];
  }
  var button2 = (label) => (layer) => layer.name === "Button" && labels(layer)[0] === label;
  async function connectScreens(page) {
    var _a;
    let count = 0;
    let withoutHover = 0;
    const missing = [];
    const starts = [];
    for (const { suffix, flow } of FLOWS) {
      const find = (name) => page.children.find((node) => node.type === "FRAME" && node.name === name + suffix);
      const home = find(PAGES.Dashboard);
      if (!home) continue;
      starts.push({ nodeId: home.id, name: flow });
      const react = async (layer, to, trigger) => {
        const target = find(to);
        if (!target && to !== CLOSE_POPUP || !("setReactionsAsync" in layer)) return false;
        const reaction = {
          trigger,
          actions: [
            target ? { type: "NODE", destinationId: target.id, navigation: isPopup(to) ? "OVERLAY" : "NAVIGATE", transition: null, resetScrollPosition: true, resetInteractiveComponents: true } : { type: "CLOSE" }
          ]
        };
        try {
          const hover = await hoverReactions(layer);
          try {
            await layer.setReactionsAsync([reaction, ...hover]);
          } catch (error) {
            if (hover.length === 0) throw error;
            console.error("No hover effect:", layer.name, error);
            withoutHover += 1;
            await layer.setReactionsAsync([reaction]);
          }
        } catch (error) {
          console.error(layer.name, error);
          return false;
        }
        count += 1;
        return true;
      };
      const connect2 = async (from, matches, to, what) => {
        var _a2, _b;
        const layers = (_b = (_a2 = find(from)) == null ? void 0 : _a2.findAll(matches)) != null ? _b : [];
        const results = [];
        for (const layer of layers) results.push(await react(layer, to, { type: "ON_CLICK" }));
        if (results.length === 0 || results.includes(false)) missing.push(`${from + suffix}: ${what}`);
      };
      const isPhone2 = suffix === ", phone";
      const withLinks = [
        "01 Alert queue",
        "02 Alert queue, three selected",
        "03 Alert detail",
        "04 Alert closed",
        "05 Shift dashboard",
        "06 Cases",
        "07 Case detail",
        "08 System",
        "09 Loading",
        "10 Empty",
        "11 Error"
      ];
      for (const from of isPhone2 ? ["12 Menu"] : withLinks) {
        const links = (_a = find(from)) == null ? void 0 : _a.findOne(named("Phone menu", "Top bar", "Top bar tablet"));
        const list = links && "findOne" in links ? links.findOne(named("Links")) : null;
        for (const [label, to] of Object.entries(PAGES)) {
          if (to === from) continue;
          const link2 = list && "children" in list ? list.children.find((child) => labels(child)[0] === label) : void 0;
          if (!link2 || !await react(link2, to, { type: "ON_CLICK" })) missing.push(`${from + suffix}: ${label}`);
        }
      }
      if (isPhone2) {
        for (const from of withLinks) await connect2(from, named("Menu button"), "12 Menu", "Menu");
        await connect2("12 Menu", named("Menu button", "Shade"), "01 Alert queue", "close the menu");
      }
      for (const from of isPhone2 ? ["12 Menu"] : withLinks) await connect2(from, button2("Shortcuts"), POPUPS.shortcuts, "Shortcuts");
      await connect2(POPUPS.shortcuts, button2("Done"), CLOSE_POPUP, "Done");
      await connect2(POPUPS.shortcuts, named("Close window"), CLOSE_POPUP, "close the window");
      if (!isPhone2) {
        await connect2("01 Alert queue", button2("Add to case"), POPUPS.addOne, "Add to case");
        await connect2("01 Alert queue", button2("Close"), POPUPS.closeOne, "Close");
        for (const popup2 of [POPUPS.addOne, POPUPS.closeOne]) await connect2(popup2, button2("Cancel"), CLOSE_POPUP, "Cancel");
        await connect2(POPUPS.addOne, button2("Open case"), CLOSE_POPUP, "Open case");
        await connect2(POPUPS.closeOne, button2("Close ALT-10460"), CLOSE_POPUP, "Close ALT-10460");
      }
      await connect2("02 Alert queue, three selected", button2("Add to case"), POPUPS.addSelected, "Add to case");
      await connect2("02 Alert queue, three selected", button2("Close"), POPUPS.closeSelected, "Close");
      for (const popup2 of [POPUPS.addSelected, POPUPS.closeSelected]) await connect2(popup2, button2("Cancel"), CLOSE_POPUP, "Cancel");
      await connect2(POPUPS.addSelected, button2("Open case"), "01 Alert queue", "Open case");
      await connect2(POPUPS.closeSelected, button2("Close 3 alerts"), "01 Alert queue", "Close 3 alerts");
      const alerts = named("Alert row", "Alert card");
      for (const from of ["01 Alert queue", "02 Alert queue, three selected", "05 Shift dashboard", "07 Case detail"]) {
        await connect2(from, alerts, "03 Alert detail", "alerts");
      }
      const isAlertCheckbox = (layer) => {
        if (layer.name !== "Checkbox") return false;
        for (let parent = layer.parent; parent && parent.type !== "PAGE"; parent = parent.parent) {
          if (alerts(parent)) return true;
        }
        return false;
      };
      await connect2("01 Alert queue", isAlertCheckbox, "02 Alert queue, three selected", "checkboxes");
      await connect2("02 Alert queue, three selected", isAlertCheckbox, "01 Alert queue", "checkboxes");
      await connect2("02 Alert queue, three selected", button2("Clear selection"), "01 Alert queue", "Clear selection");
      for (const from of ["03 Alert detail", "04 Alert closed"]) await connect2(from, named("Back button"), "01 Alert queue", "Back");
      await connect2("03 Alert detail", button2("Add to case"), POPUPS.addOpened, "Add to case");
      await connect2("03 Alert detail", button2("Close alert"), POPUPS.closeOpened, "Close alert");
      for (const popup2 of [POPUPS.addOpened, POPUPS.closeOpened]) await connect2(popup2, button2("Cancel"), CLOSE_POPUP, "Cancel");
      await connect2(POPUPS.addOpened, button2("Open case"), CLOSE_POPUP, "Open case");
      await connect2(POPUPS.closeOpened, button2("Close ALT-10442"), "04 Alert closed", "Close ALT-10442");
      await connect2("04 Alert closed", named("Undo"), "03 Alert detail", "Undo");
      await connect2("04 Alert closed", button2("Reopen"), "03 Alert detail", "Reopen");
      await connect2("05 Shift dashboard", (layer) => layer.type === "TEXT" && layer.textDecoration === "UNDERLINE", "01 Alert queue", "links to the queue");
      await connect2("05 Shift dashboard", (layer) => /^Row \d+$/.test(layer.name), "01 Alert queue", "rows of the small tables");
      await connect2("05 Shift dashboard", (layer) => layer.name === "Number tile" && labels(layer)[0] === "Open", "01 Alert queue", "the number of open alerts");
      const isCase = (layer) => layer.name.startsWith("Case: ") || /^Row \d+$/.test(layer.name) && labels(layer).some((label) => label.startsWith("CASE-"));
      await connect2("06 Cases", isCase, "07 Case detail", "cases");
      await connect2("07 Case detail", named("Back button"), "06 Cases", "Back");
      const isScenario = (layer) => layer.name === "Menu" && labels(layer)[0] === "Scenario";
      await connect2("08 System", isScenario, POPUPS.scenario, "Scenario");
      const scenarios = { normal: CLOSE_POPUP, slow: "09 Loading", empty: "10 Empty", error: "11 Error" };
      for (const [scenario, to] of Object.entries(scenarios)) {
        const label = scenarioLabels[scenario];
        await connect2(POPUPS.scenario, (layer) => layer.name === "Menu option" && labels(layer)[0] === label, to, label);
      }
      await connect2("11 Error", button2("Try again"), "09 Loading", "Try again");
      for (const from of ["09 Loading", "10 Empty", "11 Error"]) await connect2(from, button2("Return to normal"), "01 Alert queue", "Return to normal");
      const loading = find("09 Loading");
      if (!loading || !await react(loading, "01 Alert queue", { type: "AFTER_TIMEOUT", timeout: 2 })) missing.push(`09 Loading${suffix}: open the queue`);
    }
    const empty = page.children.find((node) => node.name === "10 Empty");
    if (empty) starts.push({ nodeId: empty.id, name: "Empty queue" });
    page.flowStartingPoints = starts;
    return { count, missing, withoutHover };
  }

  // scripts/figma/plugin/main.ts
  function createFoundations() {
    const colors = Object.entries(darkColors);
    const pairs = contrastRules.flatMap((rule) => rule.backgrounds.map((background) => __spreadProps(__spreadValues({}, rule), { background })));
    return documentPage("Foundations", "Colours, type, spacing and corners. Every value is a variable or a style with the same name as in the code.", [
      section(
        "Colour",
        "Names describe the job of a colour. Use the variable, never the hex value.",
        frame("Colours", { w: 1344, gap: "4", wrap: true }, ...colors.map(([name, hex]) => swatch(name, hex)))
      ),
      section(
        "Contrast",
        "Every pair the console uses, with its measured contrast. Text needs at least 4.5. Borders and focus rings need at least 3.",
        frame(
          "Pairs",
          { w: 1344, gap: "2", wrap: true },
          ...pairs.map(({ foreground, background }) => frame(
            `${foreground} on ${background}`,
            { w: 260, pad: ["2", "3"], fill: background, stroke: "border-subtle", radius: "small" },
            text(`${foreground} on ${background}`, "Small", foreground, { w: "fill" }),
            text(contrastRatio(darkColors[foreground], darkColors[background]).toFixed(1), "Small bold", foreground)
          ))
        )
      ),
      section(
        "Type",
        "IBM Plex Sans for reading. IBM Plex Mono for values that are compared character by character.",
        ...textStyleNames.map((name) => text(`${name}: Mass file rename on WS-FIN-030`, name, "text", { name }))
      ),
      section(
        "Spacing",
        "",
        ...Object.keys(spacing).map((name) => frame(
          `space/${name}`,
          { gap: "3", align: "center" },
          text(`space/${name}, ${parseFloat(spacing[name]) * 16} px`, "Body", "text", { w: 140 }),
          frame("Example", { w: parseFloat(spacing[name]) * 16, h: 16, fill: "accent" })
        ))
      ),
      section(
        "Corners",
        "",
        frame(
          "Corners",
          { gap: "4" },
          ...Object.keys(radii).map((name) => frame(`radius/${name}`, { w: 160, h: 64, align: "center", justify: "center", fill: "raised", stroke: "border-control", radius: name }, text(`${name}, ${radii[name]}`)))
        )
      )
    ]);
  }
  async function connect(page) {
    const { count, missing, withoutHover } = await connectScreens(page);
    if (missing.length > 0) console.warn(`Not connected:
${missing.join("\n")}`);
    return `${count} connections${missing.length > 0 ? `, ${missing.length} not found (${missing.slice(0, 3).join("; ")})` : ""}${withoutHover > 0 ? `, ${withoutHover} links without a hover effect` : ""}.`;
  }
  var componentSets = (page) => page.findAll((node) => node.type === "COMPONENT_SET");
  async function run() {
    const existing = figma.root.children.find((page) => page.name === "Screens");
    if (existing) {
      figma.notify("Updating the screens. This can take a minute.");
      await figma.setCurrentPageAsync(existing);
      const before = new Set(existing.children.map((node) => node.id));
      let added;
      let removed = 0;
      let newComponents = 0;
      let updated = 0;
      let shortcuts = 0;
      let hoverEffects2 = 0;
      let scrolling = 0;
      let centred = 0;
      let resized = 0;
      let spaced = 0;
      let headers = 0;
      let problem = "";
      try {
        const components2 = figma.root.children.find((page) => page.name === "Components");
        if (!components2) throw new Error('The page "Components" was renamed or deleted.');
        await loadExisting(components2);
        newComponents = updateComponents(components2);
        ({ added, removed } = await addMissingScreens(existing));
        updated = await updateScreens(existing);
        shortcuts = await updateShortcuts(existing);
        updated += await useHoverComponents(existing);
        updated += updatePhonePages(existing) + updateSmallHeadings(existing);
        headers = await updateTableHeaders(components2, existing);
        hoverEffects2 = await addHoverEffects(componentSets(components2));
        ({ scrolling, centred, resized, spaced } = await fixScrolling(existing));
        await finishPending();
        await finishPending();
      } catch (error) {
        for (const node of existing.children.filter(({ id }) => !before.has(id))) node.remove();
        added = [];
        problem = ` Not everything was updated: ${error instanceof Error ? error.message : String(error)}`;
      }
      const darkened = copyPopupBackground(existing);
      const connections2 = await connect(existing);
      if (added.length > 0) figma.viewport.scrollAndZoomIntoView(added.filter((node) => !node.removed).slice(0, 1));
      const changes = [
        [newComponents, "components and variants added"],
        [added.length, "screens added"],
        [removed, "old screens removed"],
        [updated, "parts of screens updated"],
        [shortcuts, "shortcuts updated"],
        [hoverEffects2, "hover effects added"],
        [scrolling, "screens now scroll"],
        [resized, "screens now fit a browser window"],
        [spaced, "dashboards got space at the end"],
        [centred, "messages centred"],
        [headers, "table headers made clearer"],
        [darkened, "popups got the dark layer"]
      ].filter(([count]) => count > 0);
      figma.closePlugin(`Done: ${changes.map(([count, what]) => `${count} ${what}, `).join("")}${connections2}${problem}`);
      return;
    }
    const collections = await figma.variables.getLocalVariableCollectionsAsync();
    if (figma.currentPage.children.length > 0 || collections.length > 0 || figma.root.children.length > 1) {
      figma.closePlugin("This file is not empty. Create a new design file and run the plugin there.");
      return;
    }
    figma.notify("Building the design system. This can take a minute.");
    createVariables();
    await createTextStyles();
    const foundations = figma.currentPage;
    foundations.name = "Foundations";
    createFoundations();
    const components = figma.createPage();
    components.name = "Components";
    await figma.setCurrentPageAsync(components);
    const all = createComponents();
    documentPage(
      "Components",
      "Change a component here and every screen follows. In a screen, select a component to change its texts and variants in the right panel.",
      all.map((node) => section(node.name, node.description, node))
    );
    const hoverEffects = await addHoverEffects(componentSets(components));
    await finishPending();
    const screens = figma.createPage();
    screens.name = "Screens";
    await figma.setCurrentPageAsync(screens);
    screens.prototypeBackgrounds = [figma.util.solidPaint("#2A323C")];
    const created = await createScreens();
    await finishPending();
    const connections = await connect(screens);
    figma.viewport.scrollAndZoomIntoView(created.slice(0, 4));
    figma.closePlugin(`Done: ${all.length} components and ${created.filter((node) => !isPopup(node.name)).length} screens, ${hoverEffects} hover effects, ${connections}`);
  }
  run().catch((error) => {
    console.error(error);
    figma.closePlugin(`The plugin stopped: ${error instanceof Error ? error.message : String(error)}`);
  });
})();
