# Contributing to Real Engine

Thank you for your interest in contributing to Real Engine!

## Development Setup

1. Fork and clone the repository
2. Install pnpm: `npm install -g pnpm`
3. Install dependencies: `pnpm install`
4. Start development: `pnpm dev`

## Project Structure

Real Engine is a monorepo managed by pnpm workspaces and Turborepo.

- `packages/` — Engine packages
- `apps/` — Applications (editor)
- `tests/` — Test suites
- `docs/` — Documentation

## Code Style

- TypeScript strict mode
- Prettier for formatting (run `pnpm format`)
- ESLint for linting (run `pnpm lint`)
- Conventional commits

## Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation changes
- `refactor:` — Code restructuring (no feature change)
- `test:` — Adding or updating tests
- `chore:` — Maintenance tasks
- `perf:` — Performance improvements

Examples:
```
feat: add health regen system
fix: fix entity query performance
docs: update ECS guide
```

## Pull Request Process

1. Create a feature branch: `git checkout -b feat/my-feature`
2. Make your changes
3. Run checks: `pnpm typecheck && pnpm lint && pnpm test`
4. Commit with conventional commits
5. Push and open a PR
6. Fill out the PR template

## Package Guidelines

- Each package should be independently publishable
- Use `workspace:*` for internal dependencies
- Export types alongside implementations
- Keep package APIs minimal and focused

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run with coverage
pnpm test:coverage
```

## Questions?

Open a [discussion](https://github.com/real-engine/real/discussions) or check the [docs](docs/).
