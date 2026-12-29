/**
 * Runs inside the browser page. Turns what is on screen into an SVG made of plain rectangles,
 * lines and text, which Figma opens as editable layers. Groups are named after the component styles.
 * Everything is inside one function because the browser receives only this function.
 */
export function pageToSvg(): string {
  const escape = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const round = (value: number) => Math.round(value * 100) / 100;
  const isVisibleColor = (color: string) => color !== 'transparent' && !/rgba\(.*, 0\)/.test(color);
  const measure = document.createElement('canvas').getContext('2d')!;

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
  const control = getComputedStyle(document.documentElement).getPropertyValue('--color-border-control').trim();
  const canvasColor = getComputedStyle(document.documentElement).getPropertyValue('--color-canvas').trim();
  /** Everything is larger on large monitors, including the marks drawn here. */
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
  const onAccent = getComputedStyle(document.documentElement).getPropertyValue('--color-on-accent').trim();

  function drawText(value: string, x: number, top: number, style: CSSStyleDeclaration, color = style.color): string {
    measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const baseline = top + measure.measureText('H').fontBoundingBoxAscent;
    const family = style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
    const underline = style.textDecorationLine.includes('underline') ? ' text-decoration="underline"' : '';
    return `<text x="${round(x)}" y="${round(baseline)}" fill="${color}" font-family="${family}" font-size="${round(parseFloat(style.fontSize))}" font-weight="${style.fontWeight}"${underline}>${escape(value)}</text>`;
  }

  /** Splits a text node into the lines the browser made of it. */
  function drawTextNode(node: Text, style: CSSStyleDeclaration): string {
    const lines: { text: string; left: number; top: number }[] = [];
    const range = document.createRange();
    for (let index = 0; index < node.data.length; index += 1) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const box = range.getClientRects()[0];
      if (!box || box.width === 0) continue;
      const current = lines.at(-1);
      if (current && Math.abs(current.top - box.top) < 3) current.text += node.data[index];
      // A line starts at its first letter, because SVG drops spaces at the start of a text.
      else if (node.data[index].trim()) lines.push({ text: node.data[index], left: box.left, top: box.top });
    }
    return lines
      .filter((line) => line.text.trim())
      .map((line) => drawText(line.text.replace(/\s+/g, ' ').trimEnd(), line.left + scrollX, line.top + scrollY, style))
      .join('');
  }

  function drawBox(x: number, y: number, width: number, height: number, style: CSSStyleDeclaration): string {
    const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).map((side) => ({
      width: style[`border${side}Style`] === 'none' ? 0 : parseFloat(style[`border${side}Width`]),
      color: style[`border${side}Color`],
    }));
    const isEven = sides.every((side) => side.width === sides[0].width && side.color === sides[0].color);
    const hasFill = isVisibleColor(style.backgroundColor);
    const line = isEven && isVisibleColor(sides[0].color) ? sides[0].width : 0;
    const radius = style.borderTopLeftRadius.endsWith('%') ? width / 2 : parseFloat(style.borderTopLeftRadius);
    let result = '';
    if (hasFill || line > 0) {
      const dash = style.borderTopStyle === 'dashed' ? ' stroke-dasharray="3 3"' : '';
      result += `<rect x="${round(x + line / 2)}" y="${round(y + line / 2)}" width="${round(width - line)}" height="${round(height - line)}" rx="${round(radius)}" fill="${hasFill ? style.backgroundColor : 'none'}"${line ? ` stroke="${sides[0].color}" stroke-width="${line}"${dash}` : ''}/>`;
    }
    if (!isEven) {
      const [top, right, bottom, left] = sides;
      const strip = (side: (typeof sides)[number], sx: number, sy: number, sw: number, sh: number) => {
        if (side.width > 0 && isVisibleColor(side.color)) {
          result += `<rect x="${round(sx)}" y="${round(sy)}" width="${round(sw)}" height="${round(sh)}" fill="${side.color}"/>`;
        }
      };
      strip(top, x, y, width, top.width);
      strip(right, x + width - right.width, y, right.width, height);
      strip(bottom, x, y + height - bottom.width, width, bottom.width);
      strip(left, x, y, left.width, height);
    }
    // The highlighted row is marked with an inner shadow on its left edge.
    if (style.boxShadow.includes('3px 0px 0px 0px inset')) {
      result += `<rect x="${round(x)}" y="${round(y)}" width="3" height="${round(height)}" fill="${accent}"/>`;
    }
    return result;
  }

  /** The browser draws checkboxes, radio buttons and the text of fields itself, so they are drawn again here. */
  function drawControl(element: Element, x: number, y: number, box: DOMRect, style: CSSStyleDeclaration): string {
    const middle = y + box.height / 2;
    const textTop = middle - parseFloat(style.fontSize) * 0.65;
    const inset = x + parseFloat(style.paddingLeft) + 1;
    if (element instanceof HTMLSelectElement) {
      return drawText(element.selectedOptions[0]?.label ?? '', inset, textTop, style);
    }
    if (element instanceof HTMLTextAreaElement) {
      return element.value ? drawText(element.value, inset, y + 5, style) : '';
    }
    if (!(element instanceof HTMLInputElement)) return '';
    if (element.type === 'checkbox' || element.type === 'radio') {
      const isOn = element.checked || element.indeterminate;
      const radius = element.type === 'radio' ? box.width / 2 : 2;
      const shape = `<rect x="${round(x + 1)}" y="${round(y + 1)}" width="${box.width - 2}" height="${box.height - 2}" rx="${radius}" fill="${isOn && element.type === 'checkbox' ? accent : canvasColor}" stroke="${isOn ? accent : control}"/>`;
      if (!isOn) return shape;
      if (element.type === 'radio') return `${shape}<circle cx="${x + box.width / 2}" cy="${middle}" r="${4 * unit}" fill="${accent}"/>`;
      const mark = element.indeterminate ? `M${x + 4 * unit} ${middle}h${8 * unit}` : `M${x + 4 * unit} ${middle}l${3 * unit} ${3 * unit}l${5 * unit} ${-6 * unit}`;
      return `${shape}<path d="${mark}" fill="none" stroke="${onAccent}" stroke-width="2"/>`;
    }
    const muted = getComputedStyle(element, '::placeholder').color;
    return element.value
      ? drawText(element.value, inset, textTop, style)
      : drawText(element.placeholder, inset, textTop, style, muted);
  }

  function drawMarker(element: Element, x: number, y: number): string {
    const style = getComputedStyle(element, '::before');
    if (style.content === 'none' || style.position !== 'absolute') return '';
    const border = parseFloat(getComputedStyle(element).borderLeftWidth);
    return drawBox(x + border + parseFloat(style.left), y + parseFloat(style.top), parseFloat(style.width), parseFloat(style.height), style);
  }

  /** "_button_1gpn5_13" becomes "button". Rows are named after the alert or case they show. */
  function layerName(element: Element): string {
    const row = element.matches('tbody tr') ? /(ALT|CASE)-\d+/.exec(element.textContent ?? '')?.[0] : null;
    if (row) return `row ${row}`;
    const fromStyle = /_([a-zA-Z]\w*?)_\w+_\d+/.exec(element.getAttribute('class') ?? '')?.[1];
    if (fromStyle) return fromStyle;
    return element.matches('main, nav, table, thead, tbody, ul, ol, dl, section, header, form') ? element.localName : '';
  }

  let clips = 0;

  function draw(element: Element): string {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    if (style.display === 'none' || style.visibility === 'hidden') return '';
    // Hidden for the eye only, such as the column names on phones.
    if (style.clipPath === 'inset(50%)') return '';
    if (element.matches('script, noscript, option') || box.bottom + scrollY < 0) return '';
    const x = box.left + scrollX;
    const y = box.top + scrollY;

    if (element instanceof SVGSVGElement) {
      const shapes = element.innerHTML.replace(/currentcolor/gi, style.color);
      const scale = round(box.width / element.viewBox.baseVal.width);
      // Colours and line widths that the icon sets for all of its shapes.
      const look = ['fill', 'stroke', 'stroke-width']
        .filter((name) => element.hasAttribute(name))
        .map((name) => ` ${name}="${element.getAttribute(name)!.replace(/currentcolor/gi, style.color)}"`)
        .join('');
      return `<g id="icon"${look} transform="translate(${round(x)} ${round(y)}) scale(${scale})">${shapes}</g>`;
    }

    let result = '';
    if (element instanceof HTMLDialogElement) {
      result += `<rect width="${document.documentElement.clientWidth}" height="${document.documentElement.scrollHeight}" fill="#000000" fill-opacity="0.6"/>`;
    }
    const isNative = element.matches('input[type="checkbox"], input[type="radio"]');
    if (!isNative && box.width > 0) result += drawBox(x, y, box.width, box.height, style);
    if (style.backgroundImage.startsWith('linear-gradient')) {
      const radius = box.height / 2;
      result += `<path d="M${round(x + radius)} ${round(y)}a${radius} ${radius} 0 0 0 0 ${box.height}z" fill="${style.color}"/>`;
    }
    if (element.matches('input, select, textarea')) result += drawControl(element, x, y, box, style);
    result += drawMarker(element, x, y);
    if (element.matches('li') && style.listStyleType === 'decimal') {
      const position = [...element.parentElement!.children].indexOf(element) + 1;
      result += drawText(`${position}.`, x - 18, y + 1, style, getComputedStyle(element, '::marker').color);
    }
    if (!element.matches('select, textarea')) {
      const isScrolling = style.overflowY === 'auto' && element.scrollHeight > element.clientHeight + 1;
      let content = '';
      for (const child of element.childNodes) {
        if (child instanceof Text) content += drawTextNode(child, style);
        else if (child instanceof Element) content += draw(child);
      }
      if (isScrolling) {
        // Only the visible part of a list that scrolls.
        clips += 1;
        content = `<clipPath id="visible-${clips}"><rect x="${round(x)}" y="${round(y)}" width="${round(box.width)}" height="${round(box.height)}"/></clipPath><g clip-path="url(#visible-${clips})">${content}</g>`;
      }
      result += content;
    }
    const name = layerName(element);
    return name && result ? `<g id="${escape(name)}">${result}</g>` : result;
  }

  // React can split one sentence into several pieces of text. Joining them gives one layer in Figma.
  document.getElementById('root')!.normalize();

  const width = document.documentElement.clientWidth;
  const height = Math.max(document.documentElement.scrollHeight, innerHeight);
  const background = getComputedStyle(document.body).backgroundColor;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n<rect id="background" width="${width}" height="${height}" fill="${background}"/>\n${draw(document.getElementById('root')!)}\n</svg>\n`;
}
