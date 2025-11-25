# 🎃 Halloween Monster 👻

A team-based monster battling game tracker with strategic turn order mechanics, special abilities, and VP-based scoring.

## Overview

Halloween Monster is a multiplayer game where players form teams and battle through waves of monsters. Features include:

- **Team-based scoring** with average VP determining winners
- **Strategic turn priority allocation** each round
- **Special damage cards** (Poison, Ice, Grenade, Time Bomb, Dual Swords)
- **Status effects** that persist across rounds
- **Real-time game state tracking** and event logging

## Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Open http://localhost:3000
```

## Deployment

### GitHub Pages (Automatic)
Push to main branch - GitHub Actions will automatically build and deploy.

### Manual Deployment
```bash
pnpm deploy
```

## Game Mechanics

### Setup
1. Add 2+ players with team assignments
2. Configure number of monsters (3-20, default 13)
3. Optional: Set RNG seed and VP (HP) range in advanced options

### Each Round

**Priority Allocation**
- Teams distribute priority points among members
- Higher priority = earlier turn order

**Action Selection**
- Each player chooses:
  - Dagger attack (mandatory) → target slot 1-3
  - Special card (optional) → from hand
  - Change Order card (optional) → move position in turn order

**Resolution**
- Actions resolve in final turn order
- Monster deaths award VP equal to max HP
- Defeated monsters drop 1-2 special cards

### Cards

| Card | Damage | Notes |
|------|--------|-------|
| Dagger | 3 | Always available |
| Dual Swords | 4 or 2×2 | One-time use |
| Poison | 1 | +1 per round until death |
| Ice | 3 | Target immune rest of round |
| Grenade | 6 | One-time use |
| Time Bomb | 10 next round | Transfers to replacement |

### Victory
- Team with highest **average VP** wins
- Individual player rankings also displayed

## Advanced Options

**RNG Seed**
- Use same seed for reproducible monster sequences
- Leave empty for random generation

**VP Range**
- Set min/max HP for monsters that appear
- Default: 6-16 VP

## Project Structure

```
halloween-monster/
├── src/
│   ├── client/              # React frontend
│   │   ├── main.jsx         # Entry point
│   │   ├── App.jsx          # Main app
│   │   ├── pages/           # Setup, Game, Scoreboard
│   │   ├── components/      # UI components
│   │   ├── lib/             # Game logic (client-side)
│   │   │   ├── GameManager.js
│   │   │   ├── gameEngine.js
│   │   │   ├── models/
│   │   │   └── services/
│   │   └── styles.css
│   └── shared/              # Constants & utilities
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── package.json
```

## Testing

```bash
# Run all tests
pnpm test

# Run with coverage
pnpm test:coverage
```

## Tech Stack

- **Frontend**: React + Vite
- **Testing**: Vitest
- **Deployment**: GitHub Pages
- **Package Manager**: pnpm

## License

MIT License - feel free to use this project for your own games!
