import { memo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { WinDisplay } from "./WinDisplay.tsx";
import { countPieces, listMerges } from "./puzzle.ts";
import type { Board, Cell, Merge } from "./puzzle.ts";

type Props = {
  board: Board;
  columns: number;
  hint: Merge | null;
  onMerge: (merge: Merge) => void;
  onRefuse: () => void;
};
export const tileClass = (value: Cell) => (typeof value === "string" ? "tile wildcard" : "tile");

type Step = [columnStep: number, rowStep: number];
type Swipe = { from: number; startX: number; startY: number; step: Step; distance: number };

const MINIMUM_SWIPE = 20;
const ARROW_STEPS: Record<string, Step> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
const METER_COLUMNS = 16;
const METER_DOTS = 128;

// Zero-length strokes with round caps draw as dots, filling rows from the bottom left.
const dotsPath = (count: number) =>
  Array.from({ length: Math.min(count, METER_DOTS) }, (_, dot) =>
    `M${dot % METER_COLUMNS + 0.5} ${7.5 - Math.floor(dot / METER_COLUMNS)}h0`).join("");
const UNLIT_PATH = dotsPath(METER_DOTS);

// One lit dot per unit, so merging two tiles visibly adds their dots.
const DotMeter = memo(({ value }: { value: number }) => (
  <svg className="meter" viewBox="0 0 16 8" aria-hidden="true">
    <path d={UNLIT_PATH} />
    <path className="lit" d={dotsPath(value)} />
  </svg>
));

function animate(element: Element, keyframes: Keyframe[]) {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) element.animate(keyframes, { duration: 400, easing: "cubic-bezier(0.33, 1, 0.68, 1)" });
}

export function TileFace({ value }: { value: Cell }) {
  return (
    <>
      <span className="numeral">{value}</span>
      {typeof value === "number" && <DotMeter value={value} />}
    </>
  );
}

export function BoardView({ board, columns, hint, onMerge, onRefuse }: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [swipe, setSwipe] = useState<Swipe | null>(null);

  const rows = board.length / columns;
  const merges = listMerges(board, columns);
  const isSolved = countPieces(board) === 1;
  const isStuck = !isSolved && merges.length === 0;
  const columnOf = (index: number) => index % columns;
  const rowOf = (index: number) => Math.floor(index / columns);

  function mergeTowards(from: number, [columnStep, rowStep]: Step) {
    const column = columnOf(from) + columnStep;
    const row = rowOf(from) + rowStep;
    const to = row * columns + column;
    if (column < 0 || column >= columns || row < 0 || row >= rows || board[to] === null) return;
    if (!merges.some((merge) => merge.from === from && merge.to === to)) {
      animate(boardRef.current!.children[from], [{ borderColor: "var(--warm)" }, {}]);
      return onRefuse();
    }
    const target = boardRef.current!.children[to] as HTMLElement;
    target.focus({ preventScroll: true });
    animate(target, [{ backgroundColor: "var(--off)", borderColor: "var(--lit)" }, {}]);
    onMerge({ from, to });
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>, from: number) {
    if (!event.isPrimary || event.button !== 0 || isSolved) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setSwipe({ from, startX: event.clientX, startY: event.clientY, step: [0, 0], distance: 0 });
  }

  function handlePointerMove(event: PointerEvent) {
    if (!swipe || !event.isPrimary) return;
    const offsetX = event.clientX - swipe.startX;
    const offsetY = event.clientY - swipe.startY;
    const isHorizontal = Math.abs(offsetX) > Math.abs(offsetY);
    setSwipe({
      ...swipe,
      step: isHorizontal ? [Math.sign(offsetX), 0] : [0, Math.sign(offsetY)],
      distance: Math.abs(isHorizontal ? offsetX : offsetY),
    });
  }

  function handlePointerUp(event: PointerEvent) {
    if (!swipe || !event.isPrimary) return;
    setSwipe(null);
    if (swipe.distance >= MINIMUM_SWIPE) mergeTowards(swipe.from, swipe.step);
  }

  function handleKeyDown(event: KeyboardEvent, index: number) {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    if (event.shiftKey) return mergeTowards(index, step);
    let column = columnOf(index) + step[0];
    let row = rowOf(index) + step[1];
    while (column >= 0 && column < columns && row >= 0 && row < rows) {
      const candidate = row * columns + column;
      if (board[candidate] !== null) return (boardRef.current!.children[candidate] as HTMLElement).focus();
      column += step[0];
      row += step[1];
    }
  }

  function tileStyle(index: number): CSSProperties | undefined {
    if (swipe?.from !== index) return undefined;
    // The tile follows the finger, but never further than the neighbouring cell.
    const [columnStep, rowStep] = swipe.step;
    const moveAlong = (direction: number) => `calc(${direction} * min(${swipe.distance}px, 100% + 10px))`;
    return { transform: `translate(${moveAlong(columnStep)}, ${moveAlong(rowStep)})` };
  }

  return (
    <div
      id="board"
      ref={boardRef}
      role="group"
      aria-label="Board"
      className={isStuck ? "stuck" : ""}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {board.map((value, index) => {
        if (value === null) return <div key={index} className="gap" />;
        const classNames = [
          tileClass(value),
          index === hint?.from && "hint-from",
          index === hint?.to && "hint-to",
          swipe?.from === index && swipe.distance > 0 && "swiping",
        ];
        return (
          <button
            key={index}
            data-index={index}
            className={classNames.filter(Boolean).join(" ")}
            style={tileStyle(index)}
            aria-label={`${typeof value === "string" ? "wildcard " : ""}${value}, row ${rowOf(index) + 1}, column ${columnOf(index) + 1}`}
            onPointerDown={(event) => handlePointerDown(event, index)}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => setSwipe(null)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <TileFace value={value} />
          </button>
        );
      })}
      {isSolved && <WinDisplay number={board.find((value) => typeof value === "number")!} shape={rows / columns} />}
    </div>
  );
}
