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
      <footer>
        <span>Created by <a href="https://nadam.dev">Khaled Nadam</a></span>
        <a className="social" href="https://x.com/nadam_dev" aria-label="Khaled Nadam on X">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
          </svg>
        </a>
        <a className="social" href="https://instagram.com/nadam.dev" aria-label="Khaled Nadam on Instagram">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="1" y="1" width="22" height="22" rx="6" />
            <circle cx="12" cy="12" r="5" />
            <circle cx="18" cy="6" r="1.3" fill="currentColor" stroke="none" />
          </svg>
        </a>
      </footer>
    </main>
  );
}
