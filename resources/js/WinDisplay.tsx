import { useEffect, useRef } from "react";
import { createDotDisplay } from "./dotDisplay.ts";

const CELLS_WIDE = 48;
const CELL_SIZE = 16;
const RESOLVE_MS = 1400;
const START_DELAY_MS = 300;
const FRAME_MS = 60;

// The brand's "noise → signal": the final number resolves out of random dots.
export function WinDisplay({ number, shape }: { number: number; shape: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellsHigh = Math.round(CELLS_WIDE * shape);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d")!;
    const darkMode = matchMedia("(prefers-color-scheme: dark)");
    let drawDots: ReturnType<typeof createDotDisplay>;
    let animationFrame = 0;
    let progress = 0;
    let isCancelled = false;

    function draw() {
      const styles = getComputedStyle(canvas);
      context.clearRect(0, 0, canvas.width, canvas.height);
      drawDots(context, {
        lit: styles.borderTopColor,
        dead: styles.borderRightColor,
        ghost: styles.borderBottomColor,
        off: styles.borderLeftColor,
      }, progress);
    }

    async function start() {
      await document.fonts.load("100px 'Instrument Sans'").catch(() => {});
      if (isCancelled) return;
      drawDots = createDotDisplay(String(number), CELLS_WIDE, cellsHigh, CELL_SIZE);
      darkMode.addEventListener("change", draw);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        progress = 1;
        return draw();
      }
      const startTime = performance.now() + START_DELAY_MS;
      let lastDrawTime = -Infinity;
      const animate = (now: number) => {
        progress = Math.min(1, Math.max(0, (now - startTime) / RESOLVE_MS));
        if (progress === 1 || now - lastDrawTime >= FRAME_MS) {
          lastDrawTime = now;
          draw();
        }
        if (progress < 1) animationFrame = requestAnimationFrame(animate);
      };
      animationFrame = requestAnimationFrame(animate);
    }

    start();
    return () => {
      isCancelled = true;
      cancelAnimationFrame(animationFrame);
      darkMode.removeEventListener("change", draw);
    };
  }, [number, cellsHigh]);

  return <canvas ref={canvasRef} className="win-display" width={CELLS_WIDE * CELL_SIZE} height={cellsHigh * CELL_SIZE} aria-hidden="true" />;
}
