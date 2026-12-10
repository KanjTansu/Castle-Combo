# Night Bazaar (ตลาดราตรี)

An online tableau-building card game for the browser, for 2 to 5 players. Each player hires 9 adventurers from two night markets and arranges them in a 3×3 guild to score points. The game text is in Thai.

## How to play

1. Open the game, type a display name and open a new table, or join a friend's table with its 6-character room code.
2. The host fills empty seats with AI players (Apprentice or Veteran), picks a turn timer and starts the game.
3. On your turn, hire one adventurer from the market the Moon is in and place it in your guild. Its ability usually pays out at once; its scoring counts at the end.
4. After every guild holds 9 cards, the highest score wins.

The exact vocabulary is in [GLOSSARY.md](GLOSSARY.md).

## Run it

Requires Node.js 26.

```sh
npm install
npm run dev:server   # game server on http://localhost:2567
npm run dev:client   # Vite dev client, in a second terminal
```

Add `?mock` to the dev client URL to play the whole flow without a server.

Production build, served by the game server on port 2567:

```sh
npm run build
npm start
```

Or with Docker:

```sh
docker compose up -d
```

Every push to `main` runs the typecheck and tests, then pushes the image to Docker Hub as `night-bazaar:latest` ([workflow](.github/workflows/docker.yml)). To run it without building, with the Docker Hub username that owns the image:

```sh
docker run -d -p 2567:2567 <username>/night-bazaar:latest
```

## Develop

```sh
npm test            # full test suite (Vitest)
npm run typecheck
npm run simulate    # AI-vs-AI balance report
npm run balance     # longer AI-vs-AI run that writes a balance dashboard to .scratch/
```

| Package | What it holds |
| --- | --- |
| `packages/engine` | Pure, deterministic rules engine, the card data and the AI |
| `packages/server` | Colyseus server: tables, seats, turn timers, takeovers |
| `packages/client` | React client that renders the server's view and sends actions |

Design decisions are recorded in [docs/adr](docs/adr), and the art rules in [docs/art-direction.md](docs/art-direction.md).

## Credits and thanks

Night Bazaar is a non-commercial fan project made for learning. Its rules are inspired by the board game **Castle Combo**, designed by Grégory Grard and Mathieu Roussel, illustrated by Stéphane Escapa and published by Catch Up Games (2024). Thank you for a wonderful game. If you enjoy Night Bazaar, please buy and play the original.

The 78 adventurers, their names and the artwork in Night Bazaar are original. This project is not affiliated with or endorsed by Catch Up Games or the designers of Castle Combo.
