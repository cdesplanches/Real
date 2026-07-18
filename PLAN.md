# Real — AI-Native Game Engine

## Vision

A game engine as powerful as Unreal Engine, but where **every feature is controlled by natural language**. You describe a game in a prompt, and the engine generates the complete project: gameplay, AI behaviors, menus, multiplayer networking, assets — everything. You see the result in real-time in a visual editor, and you can iterate by simply describing changes.

**Example user interaction:**
> "Create a PC multiplayer extraction game. Players spawn in an arena, fight waves of enemies for X minutes, then extraction points open. Add all menus: lobby, character select, inventory, settings."

The engine produces a fully playable game with all systems working.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERFACE LAYER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐  │
│  │ Chat Prompt   │  │ Visual Editor│  │ Live Preview (3D)     │  │
│  │ (Natural Lang)│  │ (React UI)   │  │ (Babylon.js Viewport) │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────┬───────────┘  │
├─────────┼──────────────────┼──────────────────────┼──────────────┤
│         └──────────────────┼──────────────────────┘              │
│                    AI ORCHESTRATION LAYER                        │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Orchestrator Agent (Claude/GPT-4级别)                     │  │
│  │  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌───────────────┐  │  │
│  │  │ Game    │ │ Behavior │ │ Menu/   │ │ Network       │  │  │
│  │  │ Design  │ │ AI Agent │ │ UI Agent│ │ Agent         │  │  │
│  │  │ Agent   │ │          │ │         │ │               │  │  │
│  │  └─────────┘ └──────────┘ └─────────┘ └───────────────┘  │  │
│  │  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌───────────────┐  │  │
│  │  │ Asset   │ │ Level    │ │ Audio   │ │ QA/Testing    │  │  │
│  │  │ Gen     │ │ Design   │ │ Agent   │ │ Agent         │  │  │
│  │  │ Agent   │ │ Agent    │ │         │ │               │  │  │
│  │  └─────────┘ └──────────┘ └─────────┘ └───────────────┘  │  │
│  └────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                GAME SPECIFICATION LAYER (中间表示)               │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  RealSpec — JSON/YAML game description format              │  │
│  │  • Entity definitions (components, tags)                   │  │
│  │  • System definitions (behavior trees, state machines)     │  │
│  │  • Scene graphs (levels, prefabs, spawn points)            │  │
│  │  • UI layouts (menus, HUD, inventory)                      │  │
│  │  • Network topology (client/server, peer-to-peer)          │  │
│  │  • Audio design (SFX, music, ambience)                     │  │
│  └────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                  CODE GENERATION LAYER                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  NovaCompiler                                               │  │
│  │  • RealSpec → TypeScript game code                          │  │
│  │  • Template-based generation (not raw LLM output)          │  │
│  │  • Type-safe, validated, tested                             │  │
│  │  • Hot-reload capable                                       │  │
│  └────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                    RUNTIME ENGINE LAYER                          │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Real Runtime                                         │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │  │
│  │  │ ECS Core │ │ Renderer │ │ Physics  │ │ Audio        │  │  │
│  │  │ (Custom) │ │(Babylon) │ │ (Rapier) │ │ (Tone.js)    │  │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  │  │
│  │  │ Input    │ │ Animation│ │ AI/Path- │ │ Networking   │  │  │
│  │  │ System   │ │ System   │ │ finding  │ │ (WebSocket)  │  │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘  │  │
│  └────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                  ASSET PIPELINE LAYER                           │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • 3D Model Generation (AI text-to-3D)                     │  │
│  │  • Texture Generation (AI text-to-image)                   │  │
│  │  • Audio Generation (AI text-to-sound)                     │  │
│  │  • Animation (procedural + AI)                              │  │
│  │  • Procedural Content (terrain, levels, dungeons)           │  │
│  └────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                 TESTING & QA LAYER                              │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  • Automated gameplay testing (bot players)                │  │
│  │  • Visual regression (screenshot comparison)               │  │
│  │  • Performance profiling (FPS, memory, network)            │  │
│  │  • AI-powered bug detection and fixing                     │  │
│  └────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Rendering** | Babylon.js 9.x | Full engine (not library): built-in physics, GUI, Inspector, WebGPU support, TypeScript-first, Microsoft-backed |
| **ECS** | Custom lightweight ECS | AI-optimized: small API surface, verb-based, composable. inspired by Koota/IWSDK patterns |
| **Physics** | Rapier3D (WASM) | Best-in-class WASM physics, used by MavonEngine and Stem-Studio |
| **Audio** | Tone.js + Howler.js | Web Audio API synthesis + spatial audio |
| **AI/LLM** | OpenAI GPT-4o + Claude Sonnet 4 | Multi-model: GPT for code gen, Claude for design reasoning |
| **Frontend** | React 19 + Vite | Editor UI, chat interface, visual panels |
| **Backend** | Cloudflare Workers + Durable Objects | Serverless compute, real-time state, multiplayer |
| **Storage** | R2 (assets) + D1 (metadata) + KV (config) | Object storage, relational data, edge caching |
| **Networking** | WebSocket (Durable Objects) + WebRTC | Real-time multiplayer, voice chat |
| **Asset Gen** | FLUX.1 (images) + Hunyuan3D (3D) + Bark (audio) | Open-source AI asset generation |
| **Build** | Bun + TypeScript 5.5+ | Fast builds, strict typing |
| **Testing** | Vitest + Playwright | Unit tests + E2E visual testing |
| **Desktop** | Tauri v2 | Native desktop app wrapping the web editor |

---

## Core Concepts

### 1. RealSpec — The Game Specification Format

RealSpec is a JSON/YAML format that fully describes a game. AI agents generate RealSpec, and the compiler converts it to runnable code.

```yaml
# Example: Extraction Game RealSpec
game:
  title: "Arena Extraction"
  platform: PC
  genre: extraction_shooter
  multiplayer:
    mode: dedicated_server
    max_players: 8
    tick_rate: 60

entities:
  player:
    components:
      - Transform { spawn: "player_start" }
      - Health { max: 100, regen: 2 }
      - Inventory { slots: 20, weight_limit: 50 }
      - CharacterController { speed: 8, jump: 12 }
      - PlayerInput { device: keyboard_mouse }
      - MeshRef { model: "player_character" }
    tags: [controllable, damageable]

  enemy_grunt:
    components:
      - Transform { }
      - Health { max: 50 }
      - AI_BehaviorTree { tree: "patrol_and_chase" }
      - MeshRef { model: "grunt_enemy" }
      - Combat { damage: 10, range: 15, attack_speed: 1.5 }
    tags: [damageable, enemy]

  extraction_zone:
    components:
      - Transform { }
      - TriggerZone { radius: 10 }
      - ExtractionTimer { unlock_time: 180 }
    tags: [interactive, objective]

systems:
  - WaveSpawner:
      description: "Spawns enemy waves that increase in difficulty"
      config:
        wave_interval: 45
        enemies_per_wave: [5, 8, 12, 16, 20]
        difficulty_scaling: 1.15

  - ExtractionSystem:
      description: "Manages extraction zone unlock and player extraction"
      config:
        extraction_duration: 5
        zone_unlock_time: 180

  - CombatSystem:
      description: "Handles all combat interactions"
      config:
        friendly_fire: false
        hitbox_precision: high

scenes:
  main_menu:
    - UI_Panel { id: "title_screen" }
    - UI_Button { text: "Play", action: "start_matchmaking" }
    - UI_Button { text: "Settings", action: "open_settings" }
    - UI_Button { text: "Quit", action: "quit" }
    - BackgroundScene { model: "menu_arena" }
    - AmbientAudio { track: "menu_music" }

  lobby:
    - UI_Panel { id: "lobby_screen" }
    - UI_PlayerList { max: 8 }
    - UI_Countdown { duration: 15 }
    - UI_Loadout { slots: 3 }

  game_arena:
    - Terrain { size: 200, heightmap: "procedural" }
    - SpawnPoint { id: "player_start", count: 8 }
    - SpawnPoint { id: "enemy_spawns", count: 12, type: "enemy" }
    - ExtractionZone { position: [0, 0, -80] }
    - CoverPoints { count: 30, distribution: "random" }
    - Lighting { type: "directional", sky: "dynamic_day_night" }

networking:
  replication:
    - Transform (every tick)
    - Health (on_change)
    - Combat (reliable)
    - Inventory (reliable)
  authority: server
  interpolation: true
  prediction: true
```

### 2. AI-Native ECS — Built for LLM Generation

The ECS is designed with a **minimal, verb-based API** that LLMs can reliably generate. Unlike traditional game engines with sprawling APIs, Real's ECS has ~30 core components and ~20 core systems.

```typescript
// Component definitions — AI generates these from RealSpec
// Each component is a plain data object (no methods)

interface Transform {
  position: [number, number, number];
  rotation: [number, number, number, number]; // quaternion
  scale: [number, number, number];
}

interface Health {
  current: number;
  max: number;
  regen: number;
  isDead: boolean;
}

interface AI_BehaviorTree {
  treeId: string;
  blackboard: Record<string, unknown>;
  currentNode: number;
  status: 'running' | 'success' | 'failure';
}

// System definitions — AI generates behavior logic
// Systems are pure functions, easy for AI to reason about

function chasePlayerSystem(world: World, dt: number) {
  for (const entity of world.query(['Transform', 'AI_BehaviorTree', 'Combat'])) {
    const target = world.getClosestPlayer(entity.transform.position);
    if (!target) continue;

    const distance = vec3.distance(entity.transform.position, target.position);
    if (distance <= entity.combat.range) {
      entity.combat.attackTimer -= dt;
      if (entity.combat.attackTimer <= 0) {
        world.emit('damage', { target: target.id, amount: entity.combat.damage });
        entity.combat.attackTimer = 1 / entity.combat.attack_speed;
      }
    } else {
      // Move toward player
      const direction = vec3.normalize(vec3.sub(target.position, entity.transform.position));
      vec3.add(entity.transform.position, vec3.scale(direction, entity.speed * dt));
    }
  }
}
```

**Why this design works for AI:**
- Components are plain data (JSON-serializable)
- Systems are pure functions with clear inputs/outputs
- Small API surface (~30 components, ~20 systems)
- Verb-based naming: `chasePlayer`, `spawnWave`, `extractPlayer`
- Type-safe: AI gets autocomplete and error checking

### 3. Multi-Agent AI Architecture

```
User Prompt
    │
    ▼
┌─────────────────────────┐
│   Orchestrator Agent     │  ← Parses high-level intent
│   (Main LLM)            │     Creates task breakdown
└─────────┬───────────────┘
          │
    ┌─────┼─────┬─────┬─────┬─────┬─────┐
    ▼     ▼     ▼     ▼     ▼     ▼     ▼
  Game   Behav  Menu  Net   Asset Audio  QA
  Design ior    UI    Agent Gen   Agent  Agent
  Agent  Agent  Agent       Agent
    │     │     │     │     │     │     │
    └─────┼─────┴─────┴─────┴─────┴─────┘
          │
          ▼
    RealSpec (game definition)
          │
          ▼
    NovaCompiler → TypeScript Code
          │
          ▼
    Babylon.js Runtime → Playable Game
```

Each agent has:
- **System prompt**: Expertise domain + code examples
- **Tool access**: Can read/write files, query the engine, test changes
- **Validation**: Output is validated against RealSpec schema before compilation

---

## Project Structure

```
novaengine/
├── packages/
│   ├── core/                    # ECS, components, systems
│   │   ├── src/
│   │   │   ├── ecs/
│   │   │   │   ├── World.ts           # ECS world (entity management)
│   │   │   │   ├── Component.ts       # Component base types
│   │   │   │   ├── System.ts          # System base class
│   │   │   │   ├── Query.ts           # Entity queries
│   │   │   │   └── Events.ts          # Event bus
│   │   │   ├── components/
│   │   │   │   ├── Transform.ts
│   │   │   │   ├── Health.ts
│   │   │   │   ├── MeshRef.ts
│   │   │   │   ├── AI_BehaviorTree.ts
│   │   │   │   ├── Combat.ts
│   │   │   │   ├── Inventory.ts
│   │   │   │   ├── PlayerInput.ts
│   │   │   │   ├── TriggerZone.ts
│   │   │   │   └── ... (~30 total)
│   │   │   ├── systems/
│   │   │   │   ├── RenderSystem.ts
│   │   │   │   ├── PhysicsSystem.ts
│   │   │   │   ├── AISystem.ts
│   │   │   │   ├── CombatSystem.ts
│   │   │   │   ├── WaveSpawner.ts
│   │   │   │   ├── InventorySystem.ts
│   │   │   │   └── ... (~20 total)
│   │   │   ├── ai/
│   │   │   │   ├── BehaviorTree.ts    # BT runtime
│   │   │   │   ├── StateMachine.ts    # FSM runtime
│   │   │   │   ├── Blackboard.ts      # AI memory
│   │   │   │   └── Navigation.ts      # Pathfinding (A*, navmesh)
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── renderer/                # Babylon.js integration
│   │   ├── src/
│   │   │   ├── Engine.ts              # Babylon.js engine wrapper
│   │   │   ├── Scene.ts               # Scene management
│   │   │   ├── Camera.ts              # Camera controllers
│   │   │   ├── Lighting.ts            # Lighting presets
│   │   │   ├── Materials.ts           # PBR material generation
│   │   │   ├── PostProcessing.ts      # Effects pipeline
│   │   │   └── UI/
│   │   │       ├── MenuRenderer.ts    # 2D menu rendering
│   │   │       ├── HUDRenderer.ts     # In-game HUD
│   │   │       └── InventoryUI.ts     # Inventory screens
│   │   └── package.json
│   │
│   ├── physics/                 # Rapier3D wrapper
│   │   ├── src/
│   │   │   ├── PhysicsWorld.ts
│   │   │   ├── Colliders.ts
│   │   │   ├── RigidBodies.ts
│   │   │   └── Raycast.ts
│   │   └── package.json
│   │
│   ├── networking/              # Multiplayer
│   │   ├── src/
│   │   │   ├── Server.ts             # Game server (Durable Object)
│   │   │   ├── Client.ts             # Client connection
│   │   │   ├── Replication.ts        # State sync
│   │   │   ├── Prediction.ts         # Client prediction
│   │   │   └── Interpolation.ts      # Smooth rendering
│   │   └── package.json
│   │
│   ├── audio/                   # Sound system
│   │   ├── src/
│   │   │   ├── AudioManager.ts
│   │   │   ├── SpatialAudio.ts
│   │   │   ├── Music.ts              # Adaptive music
│   │   │   └── SFX.ts
│   │   └── package.json
│   │
│   ├── ai-agents/               # AI agent system
│   │   ├── src/
│   │   │   ├── Orchestrator.ts       # Main agent coordinator
│   │   │   ├── agents/
│   │   │   │   ├── GameDesignAgent.ts
│   │   │   │   ├── BehaviorAgent.ts
│   │   │   │   ├── MenuUIAgent.ts
│   │   │   │   ├── NetworkAgent.ts
│   │   │   │   ├── AssetGenAgent.ts
│   │   │   │   ├── AudioAgent.ts
│   │   │   │   └── QAAgent.ts
│   │   │   ├── prompts/              # System prompts per agent
│   │   │   ├── tools/                # Agent tool definitions
│   │   │   └── validation.ts         # Output validation
│   │   └── package.json
│   │
│   ├── compiler/                # RealSpec → Code
│   │   ├── src/
│   │   │   ├── Parser.ts             # RealSpec parser
│   │   │   ├── CodeGenerator.ts      # TS code generation
│   │   │   ├── templates/            # Code templates per component
│   │   │   ├── Validator.ts          # Spec validation
│   │   │   └── HotReload.ts          # Live code replacement
│   │   └── package.json
│   │
│   ├── asset-pipeline/          # AI asset generation
│   │   ├── src/
│   │   │   ├── ModelGenerator.ts     # Text-to-3D
│   │   │   ├── TextureGenerator.ts   # Text-to-image
│   │   │   ├── AudioGenerator.ts     # Text-to-sound
│   │   │   ├── ProceduralGen.ts      # Terrain, dungeons
│   │   │   └── CacheManager.ts       # Asset caching
│   │   └── package.json
│   │
│   └── editor/                  # Visual editor (React)
│       ├── src/
│       │   ├── App.tsx
│       │   ├── components/
│       │   │   ├── Viewport/
│       │   │   │   ├── GameViewport.tsx      # 3D viewport (Babylon.js)
│       │   │   │   ├── SceneHierarchy.tsx    # Entity tree
│       │   │   │   └── Inspector.tsx         # Component inspector
│       │   │   ├── Chat/
│       │   │   │   ├── ChatPanel.tsx         # AI chat interface
│       │   │   │   ├── MessageBubble.tsx
│       │   │   │   └── PromptInput.tsx
│       │   │   ├── Panels/
│       │   │   │   ├── AssetBrowser.tsx
│       │   │   │   ├── Console.tsx
│       │   │   │   ├── Performance.tsx
│       │   │   │   └── NetworkStats.tsx
│       │   │   └── Layout/
│       │   │       ├── EditorLayout.tsx
│       │   │       └── Toolbar.tsx
│       │   ├── hooks/
│       │   │   ├── useEngine.ts
│       │   │   ├── useAI.ts
│       │   │   └── useMultiplayer.ts
│       │   └── main.tsx
│       ├── package.json
│       └── vite.config.ts
│
├── server/                      # Cloudflare Workers backend
│   ├── src/
│   │   ├── index.ts
│   │   ├── agents/              # AI agent Workers
│   │   ├── game-server/         # Multiplayer Durable Objects
│   │   ├── asset-storage/       # R2 asset management
│   │   └── api/                 # REST API routes
│   ├── wrangler.jsonc
│   └── package.json
│
├── desktop/                     # Tauri v2 desktop app
│   ├── src-tauri/
│   └── package.json
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── package.json                 # Monorepo root (pnpm workspaces)
├── pnpm-workspace.yaml
├── tsconfig.json
└── README.md
```

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-4)
**Goal: Core engine runs, renders a scene, ECS works**

| Week | Task | Deliverable |
|------|------|-------------|
| 1 | Project setup: monorepo, TypeScript, Vite, Babylon.js boilerplate | Empty window with 3D viewport |
| 2 | ECS core: World, Entity, Component, System, Query | ECS manages entities with components |
| 3 | Renderer integration: Babylon.js ↔ ECS sync, TransformSystem | Render 1000 moving cubes at 60fps |
| 4 | Physics: Rapier3D integration, colliders, rigid bodies | Cubes collide and bounce |

**Validation:** 1000 entities moving + colliding at 60fps in browser

### Phase 2: Game Systems (Weeks 5-8)
**Goal: Playable game with AI behaviors, combat, spawning**

| Week | Task | Deliverable |
|------|------|-------------|
| 5 | Behavior Tree runtime + State Machine | AI enemies patrol and chase |
| 6 | Combat system: health, damage, projectiles, death | Enemies fight, take damage, die |
| 7 | Wave spawner, game loop (start → waves → extraction → end) | Complete game round works |
| 8 | Player controller: movement, camera, shooting, inventory | Full player experience |

**Validation:** Playable extraction game with AI enemies, combat, wave system

### Phase 3: UI & Menus (Weeks 9-11)
**Goal: Complete game with all menus and UI**

| Week | Task | Deliverable |
|------|------|-------------|
| 9 | Menu system: main menu, settings, lobby | Working menus |
| 10 | HUD: health bar, ammo, minimap, wave counter | In-game HUD |
| 11 | Inventory system, character select, loadout screen | Full UI suite |

**Validation:** Complete game loop from menu → lobby → game → results → menu

### Phase 4: Multiplayer (Weeks 12-15)
**Goal: 8-player multiplayer working**

| Week | Task | Deliverable |
|------|------|-------------|
| 12 | WebSocket server (Durable Objects), client connection | Two clients connect |
| 13 | State replication, entity synchronization | Both clients see same world |
| 14 | Client prediction, interpolation, lag compensation | Smooth multiplayer feel |
| 15 | Matchmaking, lobby, host migration | Full multiplayer experience |

**Validation:** 8 players in same game, synchronized, <100ms perceived latency

### Phase 5: AI Integration (Weeks 16-20)
**Goal: Natural language → game generation**

| Week | Task | Deliverable |
|------|------|-------------|
| 16 | Orchestrator agent: prompt parsing, task decomposition | Agent understands game requests |
| 17 | Game Design agent: generates RealSpec from prompts | Prompt → RealSpec |
| 18 | Behavior agent: generates AI behavior trees from descriptions | "Enemies patrol and chase" → working BT |
| 19 | Menu/UI agent: generates menu layouts and logic | "Add inventory screen" → working UI |
| 20 | Network agent: configures multiplayer from prompts | "8 player co-op" → replicated game |

**Validation:** User types "Create extraction game, 8 players, wave-based" → playable game

### Phase 6: Asset Pipeline (Weeks 21-24)
**Goal: AI generates 3D models, textures, audio**

| Week | Task | Deliverable |
|------|------|-------------|
| 21 | Text-to-3D pipeline (FLUX.1 → Hunyuan3D → engine) | "Red sports car" → 3D model in scene |
| 22 | Text-to-texture: AI generates PBR textures | "Rusty metal armor" → texture applied |
| 23 | Text-to-audio: SFX and music generation | "Explosion sound" → playable audio |
| 24 | Procedural generation: terrain, dungeons, levels | "Random dungeon" → playable level |

**Validation:** Full asset pipeline generates coherent game assets from prompts

### Phase 7: Editor & Polish (Weeks 25-28)
**Goal: Complete visual editor, production-ready**

| Week | Task | Deliverable |
|------|------|-------------|
| 25 | Visual editor layout: viewport, panels, chat | Complete editor UI |
| 26 | Inspector: edit entities/components in real-time | Live component editing |
| 27 | Performance profiler, debug tools, console | Production debug tools |
| 28 | Tauri desktop packaging, auto-updates | Native desktop app |

**Validation:** Editor is usable, polished, and distributes as desktop app

### Phase 8: QA & Testing (Weeks 29-30)
**Goal: Automated testing and quality assurance**

| Week | Task | Deliverable |
|------|------|-------------|
| 29 | QA agent: automated gameplay testing with bot players | AI tests games automatically |
| 30 | Visual regression, performance benchmarks | CI/CD pipeline |

---

## Key Design Decisions

### 1. Babylon.js over Three.js

**Decision:** Use Babylon.js as the rendering foundation.

**Rationale:**
- Babylon.js is a **full engine** (not just a renderer): built-in physics, GUI, audio, Inspector
- TypeScript-first: better AI code generation
- Built-in Inspector for debugging (critical for an AI-generated game)
- WebGPU support with WebGL2 fallback
- Microsoft-backed: stable API, long-term support
- Node Material Editor for procedural materials

Three.js would require assembling physics, GUI, audio, and debugging from scratch — exactly the kind of boilerplate that makes AI code generation unreliable.

### 2. Custom ECS over Existing Libraries

**Decision:** Build a lightweight ECS layer on top of Babylon.js.

**Rationale:**
- Existing ECS libraries (bitECS, Koota, bitecs) have large APIs that confuse LLMs
- Custom ECS can be **designed for AI generation**: small surface, verb-based, JSON-serializable
- Only ~30 components and ~20 systems needed
- Systems are pure functions: easy for AI to generate, easy to test
- ECS separates game logic from rendering: AI generates logic, engine handles visuals

### 3. RealSpec as Intermediate Representation

**Decision:** All AI output goes through RealSpec before code generation.

**Rationale:**
- **Validation**: RealSpec schema catches AI errors before code is generated
- **Separation**: AI describes *what*, compiler figures out *how*
- **Portability**: RealSpec can be compiled to different targets (web, desktop, console)
- **Human-readable**: Users can inspect and hand-edit the spec
- **Hot-reload**: Change spec → recompile → see changes instantly

### 4. Template-Based Code Generation

**Decision:** Generate code from templates, not raw LLM output.

**Rationale:**
- LLM-generated code has bugs; templates are tested and correct
- AI fills in **parameters** (numbers, names, configurations), not entire code blocks
- Faster generation: template instantiation is instant vs. LLM inference
- Consistent code style: all generated code follows the same patterns
- AI focuses on design decisions, not syntax

### 5. Tauri over Electron

**Decision:** Use Tauri v2 for the desktop app.

**Rationale:**
- 10x smaller bundle than Electron (~5MB vs ~50MB)
- Rust backend: better performance for asset processing
- Native menus, notifications, file system access
- Cross-platform: Windows, macOS, Linux
- WebView2/WebKit: same rendering engine as browser

---

## Multiplayer Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Client 1   │     │   Client 2   │     │   Client N   │
│  (Browser/   │     │  (Browser/   │     │  (Browser/   │
│   Desktop)   │     │   Desktop)   │     │   Desktop)   │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       └────────────────────┼────────────────────┘
                            │ WebSocket
                   ┌────────┴────────┐
                   │  Game Server    │
                   │  (Durable Obj)  │
                   │                 │
                   │  • Authority    │
                   │  • Physics      │
                   │  • Game Logic   │
                   │  • Anti-cheat   │
                   └────────┬────────┘
                            │
                   ┌────────┴────────┐
                   │  State Store    │
                   │  (D1 + R2)      │
                   └─────────────────┘
```

**Model:** Authoritative server with client prediction
- Server runs physics and game logic at 60 tick/s
- Client predicts locally, server corrects
- State replication: only changed components sent
- Interpolation: smooth entity movement between ticks

---

## AI Agent Prompts (Examples)

### Orchestrator Agent
```
You are the main orchestrator for Real. Your job is to:
1. Parse user game descriptions
2. Decompose into tasks for specialized agents
3. Coordinate agent output into a coherent RealSpec
4. Validate the final specification

You have access to: GameDesignAgent, BehaviorAgent, MenuUIAgent, 
NetworkAgent, AssetGenAgent, AudioAgent, QAAgent.

Output format: RealSpec JSON
```

### Behavior Agent
```
You are a game AI behavior specialist. You generate behavior trees 
and state machines from natural language descriptions.

Available components: Transform, Health, AI_BehaviorTree, Combat, 
PlayerInput, Inventory, MeshRef, TriggerZone, ...

Available systems: chasePlayer, patrol, flee, takeCover, attack, 
heal, respawn, extract, ...

Rules:
- Behavior trees are JSON: { type: "selector", children: [...] }
- State machines are JSON: { states: [...], transitions: [...] }
- Always include fallback behaviors
- Optimize for performance (limit query frequency)
```

---

## Performance Targets

| Metric | Target | How |
|--------|--------|-----|
| FPS (desktop) | 60fps with 1000 entities | ECS query optimization, InstancedMesh |
| FPS (browser) | 60fps with 500 entities | LOD system, frustum culling |
| Multiplayer latency | <50ms LAN, <100ms WAN | Client prediction, interpolation |
| Code generation | <5 seconds for full game | Template-based, not raw LLM |
| Asset generation | <30 seconds per asset | Cached models, async pipeline |
| Memory | <512MB for typical game | Object pooling, resource management |
| Bundle size | <5MB core engine | Tree-shaking, lazy loading |

---

## Monetization Model

| Tier | Price | Features |
|------|-------|----------|
| **Free** | $0 | Core engine, 3 AI agents, 100 assets/mo, single player |
| **Pro** | $29/mo | All agents, unlimited assets, multiplayer, priority generation |
| **Studio** | $99/mo | Custom models, dedicated server, white-label, API access |
| **Enterprise** | Custom | On-premise, custom integrations, support SLA |

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| AI generates buggy code | High | Template-based generation + validation layer |
| Babylon.js API changes | Medium | Pin versions, abstraction layer |
| Multiplayer complexity | High | Start with simple replication, add features incrementally |
| Asset quality inconsistency | Medium | Human-curated asset library + AI enhancement |
| Performance at scale | High | ECS query optimization, LOD, instancing |
| LLM costs | Medium | Cache common patterns, use smaller models for simple tasks |

---

## Open Source Strategy

- **Core engine** (ECS, renderer, physics): MIT license
- **AI agents**: Proprietary (SaaS model)
- **Editor**: Proprietary (desktop app)
- **Asset pipeline**: Partially open (templates) + proprietary (generation)
- **Community**: Plugin system for custom components/systems

---

## Next Steps

1. **Validate Phase 1**: Set up project, confirm Babylon.js + ECS integration works
2. **Build prototype**: Playable cube demo with physics
3. **Test AI generation**: Confirm LLMs can reliably generate RealSpec + component code
4. **Iterate on ECS design**: Refine API surface based on what AI generates well
5. **Multiplayer proof of concept**: Two clients, one game server, synced state

---

*This plan is a living document. Update as implementation progresses.*
