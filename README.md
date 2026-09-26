# Multiplayer Tic-Tac-Toe

A two-player browser game using a Vite frontend and a Node.js/Express/Socket.IO server. The server pairs waiting players, assigns X/O, validates turns, and broadcasts the board and game result.

## Run locally

Use Node.js 22.12+ and npm. From the repository root:

```sh
npm install
npm install --prefix server
npm install --prefix web
npm run dev
```

The server defaults to `http://localhost:3001`. Open the Vite URL in two browser tabs and use the find-game control in both to be paired.

## Game flow

- Waiting players are matched into a room.
- Each player moves on their own turn.
- The server detects a winning line or a draw.
- Restart resets the board while retaining the player assignments.

## Layout and configuration

- `server/index.js` — matchmaking, rooms, move validation, and Socket.IO events.
- `web/src/main.js` — browser controls and board updates.
- `web/index.html` — page markup.

The server reads `PORT`, defaulting to 3001. The browser URL is hardcoded in `web/src/main.js`; update it too if changing the port or host.

## Build and scope

`npm run build --prefix web` builds the client; `npm run preview --prefix web` previews it while the game server remains running.

Rooms and game state are in memory and are lost on restart. This is a single-server demo without authentication or persistent scores. No automated test script is configured. See [LICENSE](LICENSE).
