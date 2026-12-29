<div align="center">

# Merge

**Swipe equal neighbours together until a single number is left.**<br>
A new puzzle every day, the same one for every player.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/intro-dark.png">
  <img src="docs/images/intro-light.png" width="830" alt="The start screen, with the title Merge down to one, a Start button and the rules of the game">
</picture>

[How to play](#how-to-play) · [Run it yourself](#run-it-yourself) · [How it works](#how-it-works) · [License](#license)

</div>

## How to play

| Start with a full board | Ask for a hint | Get down to one |
| :---: | :---: | :---: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/board-dark.png"><img src="docs/images/board-light.png" width="260" alt="A board with six number tiles and one round wildcard"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/hint-dark.png"><img src="docs/images/hint-light.png" width="260" alt="The same board with a hint outlining two tiles to merge"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/win-dark.png"><img src="docs/images/win-light.png" width="260" alt="The solved board, showing the last number, 16, drawn in lit dots"></picture> |

- **Merge equals.** Swipe a number onto an equal number beside, above or below it, and they add up.
- **Mind the direction.** The sum stays where you swiped to, and the square you left is empty for good.
- **Use the wildcards.** Round tiles merge with any number, once: `+3` adds three, `×2` doubles.
- **No mouse needed.** Move with the arrow keys and merge with <kbd>Shift</kbd> and an arrow key.

The level is a surprise each day:

| Level | Board | Tiles | Of which wildcards |
| :--- | :---: | :---: | :---: |
| Easy | 3 × 3 | 7 | 1 |
| Medium | 3 × 4 | 10 | 2 |
| Hard | 4 × 4 | 14 | 3 |

## Run it yourself

You need PHP 8.4.1 or later, Composer, and Node.js 22.18 or later.

The first time:

```bash
git clone https://github.com/khalednadam/merge.git
cd merge
composer setup
```

Then start it and open <http://localhost:8000>:

```bash
composer dev
```

Before you send a change, run the checks:

```bash
php artisan test
npm test
npm run types
```

## How it works

The server, built with [Laravel](https://laravel.com), has one job: it puts today's UTC date on the page. Everything else runs in the browser, in React and TypeScript.

1. **The date is the seed.** It picks the level and generates the board, so every player gets the same puzzle without anything being stored.
2. **Every board can be solved.** The generator starts from the final number and splits it backwards into tiles.
3. **Difficulty is measured.** The generator plays each candidate 500 times at random, and keeps only a board whose win rate fits the level.
4. **Your progress stays with you.** The current game and best times are saved in your browser.

| Where | What |
| :--- | :--- |
| [`resources/js/puzzle.ts`](resources/js/puzzle.ts) | The rules, the solver and the daily puzzle generator |
| [`resources/js/Game.tsx`](resources/js/Game.tsx) | The game screen: timer, undo, hints and best times |
| [`resources/js/shareImage.ts`](resources/js/shareImage.ts) | The image you can share after solving |
| [`routes/web.php`](routes/web.php) | The only route, which sends today's date |
| [`resources/views/game.blade.php`](resources/views/game.blade.php) | The page and its metadata |

## License

The code is open source under the [MIT license](LICENSE.md).

The logo is not. The mark in `resources/js/BrandMark.tsx` and `public/favicon.svg`, also visible in the screenshots, is Khaled Nadam's personal branding, all rights reserved. Replace it if you publish your own version.

The heading font, New Spirit, is not included either. It loads from the author's Adobe Fonts kit, so in your own version, change the `use.typekit.net` link in `resources/views/game.blade.php` to your own kit or remove it. Without a kit, headings use Georgia.
# merge
