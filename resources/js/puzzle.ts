export type LevelName = "easy" | "medium" | "hard";
export type Cell = number | string | null;
export type Board = Cell[];
export type Merge = { from: number; to: number };
type Level = {
  columns: number; rows: number; pieces: number; wildcards: number; finals: number[]; winRate: [number, number];
};
type Random = () => number;

// A board is a flat array of cells: a number, a wildcard string ("+3", "×2"), or null for a gap.
export const LEVELS: Record<LevelName, Level> = {
  easy: { columns: 3, rows: 3, pieces: 7, wildcards: 1, finals: [16, 24, 32, 40, 48], winRate: [0.03, 1] },
  medium: { columns: 3, rows: 4, pieces: 10, wildcards: 2, finals: [32, 64], winRate: [0.002, 0.03] },
  hard: { columns: 4, rows: 4, pieces: 14, wildcards: 3, finals: [64, 128], winRate: [0, 0.001] },
};

// Same seed, same numbers: this is what gives every player the same daily puzzle.
function seededRandom(seed: string): Random {
  let state = 0;
  for (const character of seed) state = Math.imul(state ^ character.charCodeAt(0), 0x01000193) + 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const CYCLE_DAYS = 365;

// Every board belongs to exactly one day of the cycle, so no puzzle returns within a year.
const cycleDayOf = (board: Board) => Math.floor(seededRandom(board.join())() * CYCLE_DAYS);

const pickRandom = <Item>(list: Item[], random: Random): Item => list[Math.floor(random() * list.length)];

function neighbours(index: number, columns: number, cellCount: number): number[] {
  const column = index % columns;
  return [
    column > 0 && index - 1,
    column < columns - 1 && index + 1,
    index >= columns && index - columns,
    index + columns < cellCount && index + columns,
  ].filter((neighbour) => neighbour !== false);
}

export function mergeValues(first: Cell, second: Cell): number | null {
  if (first === null || second === null) return null;
  if (typeof first === "string") {
    if (typeof second === "string") return null;
    return mergeValues(second, first);
  }
  if (typeof second === "string") {
    const amount = Number(second.slice(1));
    return second[0] === "+" ? first + amount : first * amount;
  }
  return first === second ? first + second : null;
}

export function listMerges(board: Board, columns: number): Merge[] {
  return board.flatMap((value, from) =>
    neighbours(from, columns, board.length)
      .filter((to) => mergeValues(value, board[to]) !== null)
      .map((to) => ({ from, to })));
}

export function applyMerge(board: Board, { from, to }: Merge): Board {
  const nextBoard = [...board];
  nextBoard[to] = mergeValues(board[from], board[to]);
  nextBoard[from] = null;
  return nextBoard;
}

export const countPieces = (board: Board) => board.filter((value) => value !== null).length;

// Pieces never move into gaps, so a board split into separate islands can never be finished.
function isConnected(board: Board, columns: number): boolean {
  const reached = new Set([board.findIndex((value) => value !== null)]);
  for (const index of reached) {
    for (const neighbour of neighbours(index, columns, board.length)) {
      if (board[neighbour] !== null) reached.add(neighbour);
    }
  }
  return reached.size === countPieces(board);
}

// Returns the merges that finish the board, or null when it is a dead end.
export function solve(board: Board, columns: number, deadEnds = new Set<string>()): Merge[] | null {
  if (countPieces(board) === 1) return [];
  const boardKey = board.join();
  if (deadEnds.has(boardKey)) return null;
  if (isConnected(board, columns)) {
    for (const merge of listMerges(board, columns)) {
      const remainingMerges = solve(applyMerge(board, merge), columns, deadEnds);
      if (remainingMerges) return [merge, ...remainingMerges];
    }
  }
  deadEnds.add(boardKey);
  return null;
}

// Every way to undo a merge: the piece at `to` came from pieces now at `from` and `to`.
function listSplits(board: Board, columns: number, useWildcard: boolean) {
  return board.flatMap((value, to) => {
    if (typeof value !== "number") return [];
    const pairs: [Cell, Cell][] = useWildcard
      ? [
          ...[2, 3, 4].filter((factor) => value % factor === 0).map((factor) => [value / factor, `×${factor}`]),
          ...[1, 2, 3, 4, 5].filter((amount) => amount < value).map((amount) => [value - amount, `+${amount}`]),
        ].flatMap(([number, wildcard]): [Cell, Cell][] => [[number, wildcard], [wildcard, number]])
      : value % 2 === 0 ? [[value / 2, value / 2]] : [];
    return neighbours(to, columns, board.length)
      .filter((from) => board[from] === null)
      .flatMap((from) => pairs.map(([fromValue, toValue]) => ({ from, to, fromValue, toValue })));
  });
}

// Works backwards from one number, so every board it returns has a solution.
function buildBoard({ columns, rows, pieces, wildcards, finals }: Level, random: Random): Board | null {
  const board: Board = Array(columns * rows).fill(null);
  board[Math.floor(random() * board.length)] = pickRandom(finals, random);
  let wildcardsLeft = wildcards;
  for (let splitsLeft = pieces - 1; splitsLeft > 0; splitsLeft--) {
    const useWildcard = random() < wildcardsLeft / splitsLeft;
    const split = pickRandom(listSplits(board, columns, useWildcard), random);
    if (!split) return null;
    board[split.from] = split.fromValue;
    board[split.to] = split.toValue;
    if (useWildcard) wildcardsLeft--;
  }
  return board;
}

// Difficulty measure: how often merging at random happens to finish the board.
function randomWinRate(board: Board, columns: number, random: Random, attempts = 500): number {
  let wins = 0;
  for (let attempt = 0; attempt < attempts; attempt++) {
    let currentBoard = board;
    for (let merges = listMerges(board, columns); merges.length; merges = listMerges(currentBoard, columns)) {
      currentBoard = applyMerge(currentBoard, pickRandom(merges, random));
    }
    if (countPieces(currentBoard) === 1) wins++;
  }
  return wins / attempts;
}

// Everyone gets the same random level on the same day.
export const levelOfDay = (date: string): LevelName =>
  pickRandom(Object.keys(LEVELS) as LevelName[], seededRandom(date));

// Changing LEVELS or anything random here changes the puzzle of the day for everyone.
export function createPuzzle(levelName: LevelName, date: string): Board {
  const level = LEVELS[levelName];
  const random = seededRandom(`${date} ${levelName}`);
  const [lowestRate, highestRate] = level.winRate;
  const cycleDay = (Date.parse(date) / 86_400_000) % CYCLE_DAYS;
  while (true) {
    const board = buildBoard(level, random);
    if (!board || cycleDayOf(board) !== cycleDay) continue;
    const winRate = randomWinRate(board, level.columns, random);
    if (winRate >= lowestRate && winRate <= highestRate) return board;
  }
}
