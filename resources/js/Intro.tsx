import { TileFace, tileClass } from "./BoardView.tsx";
import { BrandMark } from "./BrandMark.tsx";
import type { LevelName } from "./puzzle.ts";

type Props = { day: string; level: LevelName; isResuming: boolean; onStart: () => void };

const DEMO = [["", 4], ["→", 4], ["=", 8]] as const;

export function Intro({ day, level, isResuming, onStart }: Props) {
  return (
    <main className="intro">
      <header>
        <div className="brand"><BrandMark />Merge</div>
        <h1>Merge down to one</h1>
        <p>Swipe equal neighbours together until a single number is left. The {day} puzzle is {level}.</p>
        <button className="primary" onClick={onStart}>{isResuming ? "Continue" : "Start"} →</button>
      </header>
      <section>
        <h2>How to play</h2>
        <div className="demo" role="img" aria-label="4 swiped onto 4 makes 8">
          {DEMO.map(([sign, value], position) => [
            <span key={`sign ${position}`}>{sign}</span>,
            <div key={`tile ${position}`} className={tileClass(value)}><TileFace value={value} /></div>,
          ])}
        </div>
        <ul>
          <li>Swipe a number towards an equal number beside, above or below it, and they add up.</li>
          <li>The sum stays where you swiped to. The square you swiped from is empty for good, so direction matters.</li>
          <li>Round wildcards merge with any number, once: +3 adds three, ×2 doubles.</li>
          <li>Each lit dot counts as one, so a tile showing 8 has eight lit dots.</li>
          <li>On a keyboard, move with the arrow keys and merge with Shift and an arrow key.</li>
          <li>The timer starts when you press {isResuming ? "Continue" : "Start"}.</li>
        </ul>
      </section>
    </main>
  );
}
