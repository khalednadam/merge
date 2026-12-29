import assert from "node:assert/strict";
import { test } from "node:test";
import { LEVELS, applyMerge, countPieces, createPuzzle, levelOfDay, listMerges, mergeValues, solve } from "./puzzle.ts";
import type { LevelName } from "./puzzle.ts";

test("merging follows the rules", () => {
  assert.equal(mergeValues(4, 4), 8);
  assert.equal(mergeValues(4, 2), null);
  assert.equal(mergeValues("+3", 5), 8);
  assert.equal(mergeValues(5, "×2"), 10);
  assert.equal(mergeValues("+3", "+3"), null);
  assert.equal(mergeValues(4, null), null);
  assert.deepEqual(applyMerge([2, 2, null], { from: 0, to: 1 }), [null, 4, null]);
  assert.deepEqual(listMerges([1, 2, 2, 1], 2), [], "diagonals never merge");
  assert.deepEqual(listMerges([1, 2, 3, 3, 4, 5], 3), [], "row ends do not wrap");
  assert.equal(solve([1, null, 1], 3), null, "gaps cannot be crossed");
});

test("the level of the day is stable and every level gets a fair share of the year", () => {
  const dayCounts = { easy: 0, medium: 0, hard: 0 };
  for (let day = 0; day < 365; day++) {
    const date = new Date(Date.UTC(2026, 11, 29 + day)).toISOString().slice(0, 10);
    assert.equal(levelOfDay(date), levelOfDay(date));
    dayCounts[levelOfDay(date)]++;
  }
  for (const count of Object.values(dayCounts)) assert.ok(count > 90, JSON.stringify(dayCounts));
});

for (const levelName of Object.keys(LEVELS) as LevelName[]) {
  test(`a year of ${levelName} puzzles is solvable, stable and never repeats`, (context) => {
    const level = LEVELS[levelName];
    let slowestCreate = 0;
    const seenBoards = new Set<string>();
    for (let day = 0; day < 365; day++) {
      const date = new Date(Date.UTC(2026, 11, 29 + day)).toISOString().slice(0, 10);
      const createStart = performance.now();
      const board = createPuzzle(levelName, date);
      slowestCreate = Math.max(slowestCreate, performance.now() - createStart);
      if (day < 20) assert.deepEqual(createPuzzle(levelName, date), board);
      assert.equal(countPieces(board), level.pieces);
      assert.equal(board.filter((value) => typeof value === "string").length, level.wildcards);

      const solution = solve(board, level.columns);
      assert.ok(solution, `${date} has no solution`);
      const finalBoard = solution.reduce(applyMerge, board);
      assert.equal(countPieces(finalBoard), 1);
      assert.equal(typeof finalBoard.find((value) => value !== null), "number");
      seenBoards.add(board.join());
    }
    assert.equal(seenBoards.size, 365);
    context.diagnostic(`slowest create: ${slowestCreate.toFixed()} ms`);
  });
}
