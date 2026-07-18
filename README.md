# Real Engine

**AI-Native Game Engine** — Build games with natural language.

Real is an open-source game engine where you describe a game in a prompt and the engine generates the complete project: gameplay, AI behaviors, menus, multiplayer networking, assets — everything.

## Quick Start

```bash
# Install dependencies
pnpm install

# Start the editor
pnpm dev

# Or start just the core engine
cd packages/core && pnpm dev
```

## Architecture

Real Engine is built as a monorepo with the following packages:

| Package | Description |
|---------|-------------|
| `@real-engine/types` | Shared TypeScript type definitions |
| `@real-engine/core` | ECS core, components, and systems |
| `@real-engine/renderer` | Babylon.js rendering integration |
| `@real-engine/physics` | Rapier3D physics integration |
| `@real-engine/networking` | Multiplayer networking |
| `@real-engine/audio` | Audio system |
| `@real-engine/compiler` | RealSpec parser and code generator |
| `@real-engine/ai-agents` | AI agent system for game generation |
| `@real-engine/assets` | AI asset generation pipeline |
| `@real-engine/editor` | Visual editor (React + Vite) |

## How It Works

1. **Describe** your game in natural language
2. **AI agents** parse your request and generate a RealSpec
3. **Compiler** converts RealSpec to runnable game code
4. **Runtime** executes the game with Babylon.js rendering
5. **Iterate** by describing changes in the editor chat

## Development

```bash
# Install pnpm
npm install -g pnpm

# Install dependencies
pnpm install

# Start all packages in dev mode
pnpm dev

# Run tests
pnpm test

# Typecheck all packages
pnpm typecheck

# Lint all packages
pnpm lint
```

## Tech Stack

- **Rendering**: Babylon.js 9.x
- **ECS**: Custom lightweight Entity Component System
- **Physics**: Rapier3D (WASM)
- **Audio**: Web Audio API
- **Frontend**: React 19 + Vite
- **Language**: TypeScript 5.7+
- **Build**: Turborepo + pnpm workspaces
- **Testing**: Vitest
- **CI/CD**: GitHub Actions + Changesets

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.
