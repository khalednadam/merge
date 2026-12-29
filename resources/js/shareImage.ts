import { MARK_PATHS } from "./BrandMark.tsx";
import { createDotDisplay } from "./dotDisplay.ts";

const WIDTH = 1080;
const HEIGHT = 1350;
const MARGIN = 64;
const CELL_SIZE = 14;
const CELLS_WIDE = 68;
const CELLS_HIGH = 44;
const DISPLAY_TOP = 400;

// The image always uses the brand's midnight theme, whatever the player's own setting is.
const COLORS = {
  background: "#0a1022", panel: "#121a31", rule: "#273251", text: "#f1f3f8", body: "#c3cadb",
  label: "#9aa4bc", cerulean: "#4cb8f5", tangerine: "#ff9a3d",
};
const MARK_COLORS = { ghost: COLORS.rule, lit: COLORS.cerulean, dead: COLORS.label };
const SERIF = "new-spirit, 'New Spirit', Georgia, serif";
const SANS = "'Instrument Sans', sans-serif";

type Result = { time: string; day: string; level: string; usedHint: boolean };

export async function createShareImage({ time, day, level, usedHint }: Result): Promise<File> {
  await Promise.all([document.fonts.load("100px new-spirit"), document.fonts.load("100px 'Instrument Sans'")]).catch(() => {});
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d")!;
  const write = (text: string, x: number, y: number, font: string, color: string) => {
    context.font = font;
    context.fillStyle = color;
    context.fillText(text, x, y);
    return context.measureText(text).width;
  };

  context.fillStyle = COLORS.background;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.save();
  context.translate(MARGIN, MARGIN);
  context.scale(0.75, 0.75);
  for (const { color, shape } of MARK_PATHS) {
    context.fillStyle = MARK_COLORS[color];
    context.fill(new Path2D(shape));
  }
  context.restore();
  const nameWidth = write("Merge", MARGIN + 98, 105, `46px ${SERIF}`, COLORS.text);
  context.fillStyle = COLORS.tangerine;
  context.beginPath();
  context.arc(MARGIN + 98 + nameWidth + 26, 92, 8, 0, Math.PI * 2);
  context.fill();

  write(`Solved in ${time}`, MARGIN, 262, `104px ${SERIF}`, COLORS.text);
  write(`${day}, ${level} puzzle, ${usedHint ? "with" : "without"} hints`, MARGIN, 338, `40px ${SANS}`, COLORS.body);

  context.fillStyle = COLORS.panel;
  context.fillRect(MARGIN, DISPLAY_TOP, CELLS_WIDE * CELL_SIZE, CELLS_HIGH * CELL_SIZE);
  context.save();
  context.translate(MARGIN, DISPLAY_TOP);
  createDotDisplay(time, CELLS_WIDE, CELLS_HIGH, CELL_SIZE)(
    context, { lit: COLORS.tangerine, dead: COLORS.label, ghost: COLORS.rule, off: COLORS.rule }, 1,
  );
  context.restore();

  write("Can you beat my time?", MARGIN, 1130, `56px ${SERIF}`, COLORS.text);
  write("A new puzzle every day.", MARGIN, 1196, `36px ${SANS}`, COLORS.body);
  write(location.host, MARGIN, 1286, `36px ${SANS}`, COLORS.cerulean);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("The browser could not create the image.");
  return new File([blob], "merge.png", { type: "image/png" });
}
