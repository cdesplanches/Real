import { describe, it, expect } from 'vitest';
import { validateRealSpec, parseRealSpec } from '@real-engine/compiler';
import { generateGameCode } from '@real-engine/compiler';

describe('Compiler', () => {
  const validSpec = {
    game: {
      title: 'Test Game',
      platform: 'pc' as const,
      genre: 'fps' as const,
    },
    entities: {
      player: {
        components: ['Transform', 'Health', 'PlayerInput'],
        tags: ['controllable'],
      },
    },
    systems: {
      movement: {
        description: 'Handles player movement',
      },
    },
    scenes: {
      main: [
        { type: 'player', position: [0, 0, 0] },
      ],
    },
  };

  describe('validateRealSpec', () => {
    it('should validate a correct spec', () => {
      const result = validateRealSpec(validSpec);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject spec without game title', () => {
      const result = validateRealSpec({ game: {} });
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject empty input', () => {
      const result = validateRealSpec(null);
      expect(result.valid).toBe(false);
    });
  });

  describe('parseRealSpec', () => {
    it('should parse a valid spec', () => {
      const spec = parseRealSpec(validSpec);
      expect(spec.game.title).toBe('Test Game');
      expect(spec.entities?.player).toBeDefined();
    });

    it('should throw on invalid spec', () => {
      expect(() => parseRealSpec({})).toThrow();
    });
  });

  describe('generateGameCode', () => {
    it('should generate code from spec', () => {
      const code = generateGameCode(validSpec);
      expect(code).toContain('player');
      expect(code).toContain('movement');
      expect(code).toContain('main');
    });
  });
});
