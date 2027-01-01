# Deal pipeline CRM

A sales board for a fictional company that installs solar panels. Deals move from the first call to a signed contract.

Pet project. The company and its customers are made up.

## What is inside

- **Board.** Drag cards between stages with a mouse or a finger. The stage list in the deal panel does the same from the keyboard.
- **Forecast.** Each stage has a chance of closing. The header multiplies prices by it, so the number reacts to every move.
- **Quiet deals.** A card is marked when nobody has touched the deal for longer than its stage allows.
- **Rules.** A deal without a price cannot reach the offer stage, and a deal cannot be lost without a reason.
- **Undo.** Losing a deal and resetting the board can be taken back.

The rules are pure functions in `entities/deal/pipeline.ts`, without Angular in them. The store calls them, shows a refusal as a message and saves the result.

## Limits

Deals are kept in the browser's local storage, so there is one user and no server. For a team, provide another `DEALS_STORAGE` and add version checks, because two managers could move the same deal at once.

## Run

```sh
npm install
npm start
npm test
```

Structure follows Feature-Sliced Design: `app`, `pages`, `widgets`, `features`, `entities`, `shared`.

## Stack

Angular 22, signals, Angular CDK, TypeScript, Vitest
