# Real Engine Architecture

## Overview

Real Engine is structured as a layered architecture:

```
User Prompt
    ↓
AI Orchestration Layer
    ↓
RealSpec (game definition)
    ↓
Compiler (RealSpec → Code)
    ↓
Runtime Engine (ECS + Babylon.js + Rapier)
    ↓
Playable Game
```

## Layers

### 1. Types (`@real-engine/types`)
Shared TypeScript type definitions used across all packages.

### 2. Core (`@real-engine/core`)
The ECS (Entity Component System) core:
- **World**: Manages entities, components, and systems
- **Components**: Data containers (Transform, Health, Combat, etc.)
- **Systems**: Logic functions that process entities
- **AI**: Behavior trees, state machines, blackboards
- **Math**: Vector math utilities
- **Events**: Global event bus

### 3. Renderer (`@real-engine/renderer`)
Babylon.js integration for 3D rendering.

### 4. Physics (`@real-engine/physics`)
Rapier3D physics integration.

### 5. Networking (`@real-engine/networking`)
WebSocket-based multiplayer networking.

### 6. Audio (`@real-engine/audio`)
Web Audio API-based sound system.

### 7. Compiler (`@real-engine/compiler`)
Parses RealSpec and generates game code.

### 8. AI Agents (`@real-engine/ai-agents`)
Orchestrates AI agents that generate game specifications from natural language.

### 9. Assets (`@real-engine/assets`)
AI-powered asset generation pipeline.

### 10. Editor (`@real-engine/editor`)
Visual editor with React UI and Babylon.js viewport.

## Data Flow

1. User writes a prompt in the editor
2. Orchestrator agent delegates to specialized agents
3. Agents generate a RealSpec (JSON game definition)
4. Compiler validates and converts RealSpec to code
5. Runtime engine executes the game
6. Babylon.js renders the 3D scene
7. User sees the game in the viewport
