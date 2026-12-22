# GorillaZ Architecture

GorillaZ is a local, browser-based multiplayer board game built with Phaser 3
and plain JavaScript ES modules. There is no backend or build step: static
files in `public/` are served directly (for example by nginx via the Docker
image).

## Directory overview

```
public/
├── index.html              Phaser CDN script + #game-container
├── index.js                BoardGameApp: Phaser config and scene registration
├── scenes/                 Phaser scenes (preload, menu, player setup, game)
├── board/                  Board model, path data, path helpers, board renderer
├── engine/                 Game rules: engine, turns, movement, effects
├── config/                 Cell definitions, item catalogue
├── models/                 Player creation and inventory helpers
├── player/                 Player piece rendering and offsets
├── ui/                      Dice and on-screen message widgets
├── utils/                  Layout helpers and tile key parser
├── background/             Legacy/unused background renderer
├── audio/                  Background music (song.ogg)
└── img/                     Board tiles (20x20), player pieces, logo
```

## Entry point and scenes

### `public/index.js`

`BoardGameApp` creates a single `Phaser.Game` on window load:

- `type: Phaser.AUTO`, parent `#game-container`
- Scale mode `FIT`, centered horizontally and vertically
- `dom.createContainer: true` (needed for DOM inputs in `PlayerSetupScene`)
- Background color `#1d1d1d`
- Scene order: `PreloadScene`, `MenuScene`, `PlayerSetupScene`, `GameScene`

### `PreloadScene` (`public/scenes/PreloadScene.js`)

Draws a simple loading bar while preloading:

- `menu-bg` from `/img/logo.png`
- `menu-music` from `/audio/song.ogg`
- Four player piece textures: `player-0` (blue), `player-1` (red),
  `player-2` (green), `player-3` (yellow)
- All 400 board tile images named `r{row}_c{col}` from `/img/board/`
  (rows and columns 1..20)

On completion it starts `MenuScene`.

### `MenuScene` (`public/scenes/MenuScene.js`)

- Starts background music (`menu-music`, volume 0.4, looping) if not already
  present.
- Draws the logo in the top 75% of the screen (layout from `utils/Layout.js`).
- Lets the player choose 2, 3 or 4 players in `this.players` (default 2).
- On "EMPEZAR", starts `PlayerSetupScene` with `{ players: this.players }`.
- Listens to scale resize to reposition/resize the background, and removes the
  listener on scene shutdown.

### `PlayerSetupScene` (`public/scenes/PlayerSetupScene.js`)

- `init(data)` reads the player count and prepares blank name slots.
- Creates one Phaser DOM text input per player, with placeholder
  `Jugador N`.
- On "Comenzar", builds a temporary roster object with players
  `{ id, name, position: 0 }` and `currentPlayerIndex: 0`, stores it in
  `this.game.registry` under the key `engine`, then starts `GameScene`.
- Blank names fall back to `Jugador N`.

Note: `GameScene` only reads player names from this registry entry and creates
fresh player state with `createPlayers`; the registry roster's `position` and
`currentPlayerIndex` are not carried into the new engine.

### `GameScene` (`public/scenes/GameScene.js`)

Orchestrates the playable game:

1. `readRoster()` reads names from the registry `engine` entry (falls back to
   `Jugador 1`, `Jugador 2`).
2. `createPlayers(...)` creates the full player state (3 lives by default).
3. Instantiates `Board`, `BoardPath`, `BoardRenderer` and `GameEngine`.
4. Creates `GameMessage` and calls `buildVisuals()`.
5. `buildVisuals()` renders the board, computes cell positions, creates
   `PlayerRenderer`, renders player pieces, creates the `Dice`, and refreshes
   the status text.
6. `createDice()` places the die inside the board container at the position
   derived from `DICE_ANCHOR` and registers `onDiceClick`.
7. `onDiceClick()` ignores clicks while the engine is busy, the game is
   finished, or the die is rolling. Otherwise it rolls the die and calls
   `engine.play(rolled, { onEvent, askTask, onComplete })`.
8. Engine events (`life`, `land`, `reward`) are shown as transient messages.
   Other event types are not displayed in the current switch statement.
   Tasks are passed to `GameMessage.showTask`, and completion refreshes the
   status text or shows the winner.
9. `setStatusText()` displays the current player's name (or
   `🏆 <name> ha ganado`) at the top of the camera, fixed to the screen.

The resize handler `handleResize()` exists but the registration of the
`RESIZE` event is commented out, so it is not active.

## Board

### `Board` (`public/board/Board.js`)

Default 20x20 grid. `generateTiles()` produces tile descriptors
`{ row, col, key: "r{row}_c{col}" }` for rows and columns 1..20.

### `pathData.js` (`public/board/pathData.js`)

- `PATH`: ordered list of 21 board cells (1 = SALIDA through 21 = META), each
  with normalized center coordinates `{ nx, ny }` relative to the 1440x1080
  board image.
- `DICE_ANCHOR`: `{ nx: 0.8948, ny: 0.89, size: 0.09 }`, the normalized
  center and size of the dice area in the lower-right corner.

The `PATH` length (21) is the number of playable positions; the visual board is
the 20x20 grid of tile images. The path coordinates were derived from the board
artwork, while cell rules live separately in `config/cells.js`.

### `BoardPath` (`public/board/BoardPath.js`)

Wraps `PATH` as cell objects `{ index, nx, ny, x, y }`:

- `computePositions(boardRenderer)` converts normalized coordinates to local
  coordinates inside the board container using
  `cols * tileWidth` by `rows * tileHeight`.
- `getCell(index)` returns a cell clamped to valid indices.
- `getCells()`, `start`, `lastIndex`, `length` expose the path.

### `BoardRenderer` (`public/board/BoardRenderer.js`)

- Base board image size: `baseWidth: 1440`, `baseHeight: 1080`.
- Uniform tile size: `tileWidth: 72`, `tileHeight: 54`.
- `render()` destroys any previous container (and children), creates a new
  container, and lays out every tile image `r{row}_c{col}` from `(0, 0)`
  using each texture's actual width/height (`setOrigin(0, 0)`).
- `fitToScreen()` scales the container to fit the camera using
  `min(camera.width / baseWidth, camera.height / baseHeight)` and centers it.
- `getCellPosition(row, col)` returns a tile center in container-local
  coordinates.
- `getCellSize()` returns the smaller tile dimension (`min(72, 54) = 54`).
- `resize()` simply calls `fitToScreen()`.

Because players and the die are added as children of `this.container`, they
use board-local coordinates and inherit the board's scale and position.

### `BoardRenderer` vs. `BackgroundRenderer`

`public/background/BackgroundRenderer.js` is an older/parallel renderer that
draws tiles directly in scaled screen coordinates into `board.cells`. It is
not imported or instantiated anywhere in the current codebase.

## Game engine

The engine is headless: `GameEngine` does not draw anything. It mutates player
state and communicates with the UI through callbacks (`onEvent`, `askTask`,
`onComplete`).

### Player model (`public/models/CreatePlayers.js`)

`createPlayers(list, { lives = 3 })` returns players with:

```js
{
  id: "p0",
  name,
  position: 0,
  skipTurns: 0,
  lives: 3,
  items: {},
  eliminated: false
}
```

Additional runtime fields are added by the renderer and movement code:
`offset` and `sprite`.

### Inventory (`public/models/Inventory.js`)

`player.items` is a map `{ itemId: quantity }`. Pure helpers:

- `addItem(player, id, qty = 1)`
- `hasItem(player, id)`
- `countItem(player, id)`
- `removeItem(player, id, qty = 1)` (deletes the key when count reaches 0)
- `itemIds(player)`

The item catalogue in `public/config/items.js` defines `linterna`, `espada`,
`amuleto` and `oro` (`getItem(id)` returns an entry or `null`). The catalogue
is currently not imported by the engine; effects grant items by string id.

### `GameEngine` (`public/engine/GameEngine.js`)

Constructor: `new GameEngine(boardPath, players, { cells = CELLS } = {})`.

State:

- `currentPlayerIndex = 0`
- `turn = 0`
- `isBusy = false` (prevents rolls while moving/resolving)
- `finished = false`, `winner = null`
- Composed helpers: `TurnManager`, `MovementManager`, `EffectResolver`

Key methods:

- `getCurrentPlayer()`: player at `currentPlayerIndex`.
- `cellFor(position)`: clamps position to `cells` bounds and returns the cell
  definition.
- `remainingPlayers()`: players whose `eliminated` is false.
- `play(steps, { onEvent, askTask, onComplete })`: returns `false` if busy or
  finished. Otherwise sets `isBusy`, moves the current player by `steps`
  through `MovementManager`, resolves the landing cell, then finalizes the turn.
- `resolveLanding(player, ctx, done)`: emits a `land` event, asks
  `EffectResolver.plan` for the cell's effect steps, and executes them.
- `runSteps` / `execStep`: execute steps in sequence, supporting asynchronous
  steps (`move`, `moveTo`, `task`).

Supported step kinds in `execStep`:

| Kind       | Behavior |
|------------|----------|
| `message`  | Emits `message` event with text. |
| `life`     | Adjusts `player.lives`, emits `life`; marks `eliminated` and emits `eliminated` at <= 0. |
| `grant`    | Adds items to inventory, emits `grant`. |
| `consume`  | Removes an item, emits `consume`. |
| `skip`     | Adds to `player.skipTurns`, emits `skip`. |
| `extraRoll`| Sets `flags.extraRoll`, emits `extraRoll`. |
| `win`      | Sets `flags.win`. |
| `move`     | Moves relative to current position, clamped, animated; emits optional message; sets `win` if landing at last index. |
| `moveTo`   | Moves to absolute index, clamped, animated (optionally `direct`); emits optional message; sets `win` at last index. |
| `task`     | Emits `task`; if `requires` is unmet (`canAttempt === false`) emits `taskBlocked` and resolves as failure; otherwise uses `askTask`, or falls back to `window.confirm` if no `askTask` is supplied. Emits `taskResult`, then plans/executes `onSuccess` or `onFail` steps. |

`finishTurn(player, flags, onEvent, onComplete)` decides the outcome:

1. If `flags.win` and the player is not eliminated: finish with that player as
   winner.
2. Else if there are multiple players and at most one survivor: finish with the
   survivor as winner (`byElimination: true`).
3. Else if `flags.extraRoll` and the player is not eliminated: the same player
   plays again (emits `extraTurn`).
4. Else: `TurnManager.nextTurn()` advances the turn.

It then clears `isBusy` and calls `onComplete({ player, finished, winner,
extraRoll })`.

### `TurnManager` (`public/engine/TurnManager.js`)

`nextTurn()` advances `currentPlayerIndex` cyclically, incrementing `turn` on
each step. It skips eliminated players and players with `skipTurns > 0`
(decrementing `skipTurns` for each skipped turn), guarded by `guard < total *
2`. Returns the new current player.

### `MovementManager` (`public/engine/MovementManager.js`)

- `moveCurrentPlayer(steps, onComplete)`: moves the current player forward
  `steps`, capped at `boardPath.lastIndex`, then animates.
- `animateMove(player, targetIndex, onComplete, { direct = false })`:
  - No-op (but completes) when already at the target.
  - With `direct: true`: a single 450 ms tween to the target (used by death).
  - Otherwise: tweens cell by cell at 220 ms per step, forward or backward.
  - Applies the player's per-player `offset` (small circle around the cell
    center) to avoid overlap.
  - On completion sets `player.position = targetIndex` and invokes the
    callback.

The animation requires `player.sprite` to exist (it is created by
`PlayerRenderer`).

### `EffectResolver` (`public/engine/EffectResolver.js`)

Pure, stateless translation from a cell's `effect` to a list of steps. Effect
types:

- `none` -> `[]`
- `life` -> `life { delta }`
- `skip` -> `skip { turns: effect.turns ?? 1 }`
- `extraRoll` -> `extraRoll`
- `move` -> `move { steps, text }`
- `jump` -> `moveTo { index: effect.to - 1, text }`
- `item` -> `grant { ids: effect.grant ?? [] }`
- `win` -> `win`
- `guard` -> if player has `effect.item`, a `message` with `effect.okText`;
  otherwise plans `effect.else`
- `death` -> if player has `effect.savedBy`, `consume` that item with the
  text "Entregas el amuleto y te salvas de la muerte."; otherwise `moveTo`
  `(effect.to ?? 1) - 1` with `direct: true` and the text "¡Muerte! Vuelves a
  la casilla de salida."
- `task` -> optional `grant` of `effect.grant`, then a `task` step with
  `text`, `requires`, `canAttempt` (true when there is no `requires` or the
  player owns it), `onSuccess` and `onFail`

### Cells (`public/config/cells.js`)

`CELLS` is an array of 21 entries (`n` 1..21), even though the file header
comment says "20 casillas". Each entry has `n`, `name` and `effect`. Highlights:

- 1 Principio: none
- 2 Corazón: +1 life
- 3 GorilaZ: -1 life
- 4 Desafío (T-Rex): task; success `extraRoll`, fail `skip` 1 turn
- 5 Normal
- 6 Monstruo: `skip` 1 turn
- 7 Coche de supervivencia: `jump` to cell 11
- 8 Normal
- 9 Desafío (fútbol): task; success `extraRoll`, fail `skip` 1 turn
- 10 Linterna: grant `linterna`
- 11 Oscuridad: `guard` with `linterna`, otherwise `skip` 1 turn
- 12 Hueso roto: `skip` 1 turn
- 13 Normal
- 14 Desafío (espada/oso): grants `espada`, task; success `extraRoll`, fail
  `skip` 1 turn
- 15 Desafío (pringaos): requires `espada`; success `extraRoll`, fail `skip` 1
  turn
- 16 Normal
- 17 Tesoro: grant `oro` and `amuleto`
- 18 Muerte: `death`, `to: 1`, `savedBy: "amuleto"`
- 19 Desafío (baile): task; success `move +1`, fail `move -1`
- 20 Normal
- 21 Fin: `win`

Note that `jump.to` and `death.to` are 1-based cell numbers and are converted
to 0-based path indices by `EffectResolver`. Game positions correspond directly
to path indices (`PATH[position]`), and `cellFor(position)` indexes `CELLS` by
the same position.

## Renderers and visual layers

### `BoardRenderer`

Described above. Owns the board container; all board-relative visuals
(board tiles, player pieces, dice) are children of it.

### `PlayerRenderer` (`public/player/PlayerRenderer.js`)

- Creates an image per player using texture `player-${index}`, sized at
  `cellSize * 3` (where `cellSize` is `boardRenderer.getCellSize()` = 54 local
  units), inside the board container at the player's path cell position.
- Stores `player.offset` via `computeOffset(index, count, cellSize)`: for more
  than one player, offsets are distributed on a circle of radius
  `cellSize * 0.22` so pieces do not fully overlap.
- Stores the sprite as `player.sprite`.
- `getColor(index)` returns a color from a fixed palette (currently unused).

### `Dice` (`public/ui/Dice.js`)

A code-drawn die (rounded white square with pips) as a Phaser container, with
an invisible interactive rectangle (`size * 1.3` square) for clicks.

- `onClick(callback)` registers the click handler.
- `roll(onDone)`: animates a quick scale pulse and a timer of 10 ticks at 70 ms.
  Currently the face and result are hard-coded to `1` (random-value lines are
  commented out), so a roll always ends with `1` and `onDone(1)`.
- `setFace(value)` draws pips for 1..6 and logs `"DADO CAMBIA A:"`.
- `setPosition(x, y)` moves the container; `destroy()` removes the timer and
  destroys the container.

In `GameScene`, the dice container is added to the board renderer's container,
so its position and size are computed from `DICE_ANCHOR` multiplied by the
board's local width/height.

### `GameMessage` (`public/ui/GameMessage.js`)

A fixed-position overlay container at `(camera.centerX, camera.centerY - 100)`
with depth 2000 and `scrollFactor(0)`. It contains a rounded background
graphics object, an icon text, and a wrapped message text.

- `show(text, type = "info")`: chooses an icon and color by type (`danger`,
  `life`, `reward`, `info`), scales in with `Back.Out`, and hides after 2500 ms.
- `showTask(task, callback)`: shows the task text with a target icon and purple
  background. After 7000 ms it randomly resolves the task
  (`Phaser.Math.Between(0, 1) === 1`) and shows the result. There is currently
  no player input for tasks; the outcome is random.
- `hide()`: fades and scales the container out, then hides it.
- `drawBackground(color)`: draws the rounded panel (`-230, -90, 460, 180`,
  radius 25) with a white border.

## Utilities

- `public/utils/Layout.js`: `getLayout(scene)` returns camera width/height,
  center, edges, `topHeight` (75% height), and section bottoms at 25%, 50% and
  75% height. Used by menu and player setup scenes.
- `public/utils/tileKey.js`: `parseTileKey("r18_c3")` parses a tile key into
  `{ row, col }`; throws on invalid format. Currently not imported elsewhere.

## Turn and interaction flow summary

1. `PlayerSetupScene` collects names and stores a roster in the registry.
2. `GameScene` builds the board, path, players, renderers and engine.
3. Clicking the die runs `Dice.roll` (currently always yielding 1), then calls
   `GameEngine.play(rolled, callbacks)`.
4. `GameEngine` checks `isBusy` / `finished`, sets `isBusy = true`, moves the
   current player through `MovementManager`, and resolves the landing cell
   through `EffectResolver` and `execStep`.
5. `finishTurn` either ends the game (win or last survivor), keeps the same
   player for `extraRoll`, or calls `TurnManager.nextTurn()`.
6. `isBusy` is cleared and `onComplete` updates the status text or shows the
   winner.

## Deployment

- `Dockerfile`: `nginx:alpine`, copies `public/` to `/usr/share/nginx/html/`
  and `docker/nginx/default.conf` to `/etc/nginx/conf.d/default.conf`, exposes
  port 80.
- `docker-compose.yml`: service `gorillaz`, maps host port `8085` to container
  port `80`, `restart: unless-stopped`.
- `docker/nginx/default.conf`: serves `index.html` for `/` with SPA fallback,
  caches static assets for 7 days, and denies dotfiles.
- Phaser itself is loaded from the jsDelivr CDN in `public/index.html`, so the
  game requires internet access to load Phaser.

## Known current-state notes

- The die always rolls `1` because the random face/value code is commented out.
- Task challenges resolve randomly after a delay via `GameMessage.showTask`;
  there is no interactive success/failure input yet.
- `GameScene.handleResize()` is not wired to the scale resize event (the
  listener registration is commented out).
- `BackgroundRenderer`, `utils/tileKey.js`, `config/items.js` and
  `PlayerRenderer.getColor()` are present but not used by the active game flow.
- Some engine UI events (`message`, `grant`, `consume`, `skip`, `extraRoll`,
  `task`, `taskResult`, `taskBlocked`, `eliminated`, `win`, `extraTurn`) are
  emitted but not all are handled by `GameScene.handleEngineEvent`.
