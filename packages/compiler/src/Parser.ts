import { z } from 'zod';

const EntitySchema = z.object({
  components: z.array(z.string()),
  tags: z.array(z.string()).optional(),
});

const SystemSchema = z.object({
  description: z.string(),
  config: z.record(z.unknown()).optional(),
});

const SceneSchema = z.array(z.record(z.unknown()));

const MultiplayerSchema = z.object({
  mode: z.enum(['single_player', 'local_coop', 'dedicated_server', 'peer_to_peer']),
  max_players: z.number().optional(),
  tick_rate: z.number().optional(),
});

const GameSpecSchema = z.object({
  game: z.object({
    title: z.string(),
    platform: z.enum(['pc', 'web', 'mobile', 'console']).optional(),
    genre: z.string().optional(),
    multiplayer: MultiplayerSchema.optional(),
  }),
  entities: z.record(EntitySchema).optional(),
  systems: z.record(SystemSchema).optional(),
  scenes: z.record(SceneSchema).optional(),
  networking: z.record(z.unknown()).optional(),
});

export type RealSpec = z.infer<typeof GameSpecSchema>;

export function parseRealSpec(raw: unknown): RealSpec {
  return GameSpecSchema.parse(raw);
}

export function validateRealSpec(raw: unknown): { valid: boolean; errors: string[] } {
  const result = GameSpecSchema.safeParse(raw);
  if (result.success) {
    return { valid: true, errors: [] };
  }
  return {
    valid: false,
    errors: result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
  };
}
