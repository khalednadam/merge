export type DotColors = { lit: string; dead: string; ghost: string; off: string };

// Text built from dots, which leaves a ghost one cell down and right. Load Instrument Sans before calling this.
export function createDotDisplay(text: string, cellsWide: number, cellsHigh: number, cellSize: number) {
  const width = cellsWide * cellSize;
  const height = cellsHigh * cellSize;
  const sketch = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  sketch.canvas.width = width;
  sketch.canvas.height = height;
  sketch.font = "100px 'Instrument Sans', sans-serif";
  const measured = sketch.measureText(text);
  const fontSize = Math.min((width * 0.76) / measured.width, (height * 0.6) / measured.actualBoundingBoxAscent) * 100;
  sketch.font = `${fontSize}px 'Instrument Sans', sans-serif`;
  sketch.textAlign = "center";
  sketch.fillText(text, width / 2, (height + (measured.actualBoundingBoxAscent * fontSize) / 100) / 2);
  const pixels = sketch.getImageData(0, 0, width, height).data;

  const dots = Array.from({ length: cellsWide * cellsHigh }, (_, index) => {
    const x = (index % cellsWide + 0.5) * cellSize;
    const y = (Math.floor(index / cellsWide) + 0.5) * cellSize;
    return {
      x,
      y,
      isText: pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 110,
      arrival: Math.random() * 0.95,
      isDead: Math.random() < 0.035,
    };
  });

  // Progress runs from 0 (noise) to 1 (signal).
  return function draw(context: CanvasRenderingContext2D, colors: DotColors, progress: number) {
    dots.forEach((dot, index) => {
      const hasGhost = index % cellsWide > 0 && dots[index - cellsWide - 1]?.isText;
      const isNoise = Math.random() < (1 - progress) * 0.22;
      let [color, size] = [colors.off, 0.72];
      if (dot.isText && progress >= dot.arrival) [color, size] = [dot.isDead ? colors.dead : colors.lit, 1];
      else if (isNoise) [color, size] = [Math.random() < 0.5 ? colors.dead : colors.lit, 0.9];
      else if (progress > 0.6 && hasGhost) [color, size] = [colors.ghost, 0.86];
      context.fillStyle = color;
      context.beginPath();
      context.arc(dot.x, dot.y, cellSize * 0.38 * size, 0, Math.PI * 2);
      context.fill();
    });
  };
}
