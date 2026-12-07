export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawArabicTextWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  lineHeight: number
): void {
  const wrapWithCurrentFont = (): string[] => {
    const words = text.split(' ');
    const result: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) result.push(current);
        current = word;
      }
    }
    if (current) result.push(current);
    return result;
  };

  let lines = wrapWithCurrentFont();
  let effectiveLineHeight = lineHeight;
  const savedFont = ctx.font;

  if (lines.length > 2) {
    const match = savedFont.match(/(\d+(?:\.\d+)?)px/);
    if (match) {
      const origSize = parseFloat(match[1]);
      const scaledSize = Math.max(9.5, origSize * (lines.length > 3 ? 0.78 : 0.86));
      ctx.font = savedFont.replace(`${match[1]}px`, `${scaledSize}px`);
      effectiveLineHeight = lineHeight * (scaledSize / origSize);
      lines = wrapWithCurrentFont();
    }
  }

  const totalHeight = (lines.length - 1) * effectiveLineHeight;
  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, cy - totalHeight / 2 + idx * effectiveLineHeight);
  });

  if (ctx.font !== savedFont) {
    ctx.font = savedFont;
  }
}
