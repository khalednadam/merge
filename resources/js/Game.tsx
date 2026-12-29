import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { BoardView } from "./BoardView.tsx";
import { Intro } from "./Intro.tsx";
import { ShareButtons } from "./ShareButtons.tsx";
import { LEVELS, applyMerge, countPieces, createPuzzle, levelOfDay, listMerges, solve } from "./puzzle.ts";
import type { Board, LevelName, Merge } from "./puzzle.ts";

type DailyGame = { history: Board[]; seconds: number; usedHint: boolean };
type Progress = {
  date: string;
  game: DailyGame;
  bestTimes: Partial<Record<LevelName, number>>;
};
type Feedback = { hint: Merge | null; message: string };

// The game's former name: renaming the key would lose every player's best times.
const STORAGE_KEY = "last-number-standing-daily";
const NO_FEEDBACK: Feedback = { hint: null, message: "" };

const isSolved = (game: DailyGame) => countPieces(game.history.at(-1)!) === 1;
const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Storage can be missing or blocked; the game then just forgets between visits.
function loadProgress(date: string): Progress {
  let saved: Progress | null = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!); } catch {}
  // Saves from before the single daily puzzle have no `game`.
  if (saved?.date === date && saved.game) return saved;
  return {
    date,
    game: { history: [createPuzzle(levelOfDay(date), date)], seconds: 0, usedHint: false },
    bestTimes: saved?.bestTimes ?? {},
  };
}

export function Game({ date }: { date: string }) {
  const [progress, setProgress] = useState(() => loadProgress(date));
  const [feedback, setFeedback] = useState(NO_FEEDBACK);
  // A solved puzzle opens on its result; otherwise the timer waits for the start button.
  const [isPlaying, setIsPlaying] = useState(() => isSolved(progress.game));
  const playRef = useRef<HTMLElement>(null);

  const { game, bestTimes } = progress;
  const level = levelOfDay(date);
  const day = new Date(date).toLocaleDateString("en", { month: "long", day: "numeric", timeZone: "UTC" });
  const board = game.history.at(-1)!;
  const { columns, rows } = LEVELS[level];
  const solved = isSolved(game);
  const stuck = !solved && listMerges(board, columns).length === 0;
  const bestTime = bestTimes[level];

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch {}
  }, [progress]);

  useEffect(() => {
    if (!isPlaying || solved) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setProgress((current) => ({ ...current, game: { ...current.game, seconds: current.game.seconds + 1 } }));
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, solved]);

  useEffect(() => {
    playRef.current?.querySelector<HTMLElement>(".tile")?.focus({ preventScroll: true });
  }, [isPlaying]);

  function updateGame(changes: Partial<DailyGame>, nextFeedback = NO_FEEDBACK) {
    const nextGame = { ...game, ...changes };
    const isNewBest = isSolved(nextGame) && !nextGame.usedHint && nextGame.seconds < (bestTime ?? Infinity);
    setProgress({
      ...progress,
      game: nextGame,
      bestTimes: isNewBest ? { ...bestTimes, [level]: nextGame.seconds } : bestTimes,
    });
    setFeedback(nextFeedback);
  }

  function showHint() {
    // The untouched puzzle is always solvable, so this stops at the first board at the latest.
    let history = game.history;
    let solution = solve(history.at(-1)!, columns);
    while (!solution) {
      history = history.slice(0, -1);
      solution = solve(history.at(-1)!, columns);
    }
    const undoneCount = game.history.length - history.length;
    const { from, to } = solution[0];
    const hintedBoard = history.at(-1)!;
    const nextMerge = `Swipe the solid ${hintedBoard[from]} onto the dashed ${hintedBoard[to]}.`;
    updateGame({ history, usedHint: true }, {
      hint: solution[0],
      message: undoneCount
        ? `That was a dead end, so I took back ${undoneCount} ${undoneCount === 1 ? "merge" : "merges"}. ${nextMerge}`
        : nextMerge,
    });
  }

  let message = feedback.message;
  if (stuck) message = "No merges left. Undo a few steps or restart.";
  if (solved) {
    message = `Solved in ${formatTime(game.seconds)}. `;
    if (game.usedHint) message += "Best times only count without hints.";
    else if (game.seconds === bestTime) message += `That is your best ${level} time.`;
    else message += `Your best ${level} time is ${formatTime(bestTime!)}.`;
    message += " The next puzzle arrives at midnight UTC.";
  }

  if (!isPlaying) {
    return <Intro day={day} level={level} isResuming={game.seconds > 0} onStart={() => setIsPlaying(true)} />;
  }

  return (
    <main
      className="play"
      ref={playRef}
      style={{ "--board-width": `clamp(230px, calc((100svh - 300px) * ${columns / rows}), 480px)` } as CSSProperties}
    >
      <h1 className="visually-hidden">Merge, {day}</h1>
      {level === "hard" && <p className="chip">Hard level</p>}
      <p className="time" role="timer" aria-label="Time">{formatTime(game.seconds)}</p>
      <BoardView
        board={board}
        columns={columns}
        hint={feedback.hint}
        onMerge={(merge: Merge) => updateGame({ history: [...game.history, applyMerge(board, merge)] })}
        onRefuse={() => setFeedback({
          ...NO_FEEDBACK,
          message: "Only equal numbers merge, side by side. Wildcards merge with any number next to them.",
        })}
      />
      <p id="status" role="status">{message}</p>
      <div className="controls">
        {solved ? (
          <ShareButtons time={formatTime(game.seconds)} day={day} level={level} usedHint={game.usedHint} />
        ) : (
          <>
            <button disabled={game.history.length === 1} onClick={() => updateGame({ history: game.history.slice(0, -1) })}>Undo</button>
            <button disabled={game.history.length === 1} onClick={() => updateGame({ history: game.history.slice(0, 1) })}>Restart</button>
            <button onClick={showHint}>Hint</button>
          </>
        )}
      </div>
    </main>
  );
}
