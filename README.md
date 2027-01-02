# Card Table

Ten quick card games for your phone: Solitaire, Scoundrel, Golf, Pyramid, Kings in the Corner, Speed, Crazy Eights, Go Fish, Memory and War. Play alone, against the computer, or with two people on one phone.

**Play:** https://matthale365.github.io/Card-game/

**Play without internet:** open the link in Safari, tap Share, then Add to Home Screen. Open it once from the Home Screen while online and wait for "Ready to play without internet".

## Files

- `index.html`: the page and styles
- `modern.css`: the Modern look (the Wood look is in `index.html`)
- `core.js`: the table engine (dragging, undo, turns, saving)
- `games.js`: the rules and layout of each game
- `art.js`, `shuffle.js`: cards, tables and shuffle animations
- `app.js`: start screen and customizing
- `offline.js`, `sw.js`: offline play. **Change `VERSION` in `sw.js` and the version in `offline.js` with every update**, and list any new file there.

It's a static site with no build step. See [CREDITS.md](CREDITS.md) for artists and licenses.
