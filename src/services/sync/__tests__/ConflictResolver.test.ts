/**
 * ConflictResolver Tests
 *
 * Test suite for the conflict resolution handler.
 * Tests timestamp comparison and last-write-wins logic.
 *
 * @reference Story 2.4: Sync Queue Worker - Task 4
 */

import { ConflictResolver, ConflictResolution } from '../ConflictResolver';

describe('ConflictResolver', () => {
  let resolver: ConflictResolver;

  beforeEach(() => {
    resolver = new ConflictResolver();
  });

  describe('resolve method', () => {
    it('should prefer local data when local timestamp is more recent', () => {
      const localData = {
        id: '123',
        status: 'completed',
        updated_at: 1704067300, // More recent
      };

      const serverData = {
        id: '123',
        status: 'in_progress',
        updated_at: 1704067200, // Less recent
      };

      const result = resolver.resolve(localData, serverData);

      expect(result.localWins).toBe(true);
      expect(result.reason).toBe('Local change is more recent');
      expect(result.localTimestamp).toBe(1704067300);
      expect(result.serverTimestamp).toBe(1704067200);
    });

    it('should prefer server data when server timestamp is more recent', () => {
      const localData = {
        id: '123',
        status: 'in_progress',
        updated_at: 1704067200, // Less recent
      };

      const serverData = {
        id: '123',
        status: 'completed',
        updated_at: 1704067300, // More recent
      };

      const result = resolver.resolve(localData, serverData);

      expect(result.localWins).toBe(false);
      expect(result.reason).toBe('Server change is more recent');
      expect(result.localTimestamp).toBe(1704067200);
      expect(result.serverTimestamp).toBe(1704067300);
    });

    it('should prefer local data when timestamps are equal (tiebreaker)', () => {
      const localData = {
        id: '123',
        status: 'completed',
        updated_at: 1704067200,
      };

      const serverData = {
        id: '123',
        status: 'in_progress',
        updated_at: 1704067200,
      };

      const result = resolver.resolve(localData, serverData);

      // Local wins on tie
      expect(result.localWins).toBe(true);
      expect(result.reason).toBe('Local change is more recent');
    });

    it('should use created_at when updated_at is not present', () => {
      const localData = {
        id: '123',
        status: 'completed',
        created_at: 1704067300,
      };

      const serverData = {
        id: '123',
        status: 'in_progress',
        created_at: 1704067200,
      };

      const result = resolver.resolve(localData, serverData);

      expect(result.localWins).toBe(true);
      expect(result.localTimestamp).toBe(1704067300);
      expect(result.serverTimestamp).toBe(1704067200);
    });

    it('should use timestamp field when present', () => {
      const localData = {
        id: '123',
        timestamp: 1704067300,
      };

      const serverData = {
        id: '123',
        timestamp: 1704067200,
      };

      const result = resolver.resolve(localData, serverData);

      expect(result.localWins).toBe(true);
    });

    it('should use completed_at field for delivery completion timestamps', () => {
      const localData = {
        id: '123',
        completed_at: 1704067300,
      };

      const serverData = {
        id: '123',
        completed_at: 1704067200,
      };

      const result = resolver.resolve(localData, serverData);

      expect(result.localWins).toBe(true);
    });

    it('should handle missing timestamps gracefully', () => {
      const localData = {
        id: '123',
        status: 'completed',
      };

      const serverData = {
        id: '123',
        status: 'in_progress',
      };

      const result = resolver.resolve(localData, serverData);

      // When no timestamps, both are 0, local wins by tiebreaker
      expect(result.localWins).toBe(true);
      expect(result.localTimestamp).toBe(0);
      expect(result.serverTimestamp).toBe(0);
    });

    it('should prioritize updated_at over created_at when both exist', () => {
      const localData = {
        id: '123',
        created_at: 1704067000,
        updated_at: 1704067200, // Should be used
      };

      const serverData = {
        id: '123',
        created_at: 1704067100,
        updated_at: 1704067150,
      };

      const result = resolver.resolve(localData, serverData);

      expect(result.localWins).toBe(true);
      expect(result.localTimestamp).toBe(1704067200); // updated_at used
    });
  });

  describe('extractTimestamp method', () => {
    it('should extract updated_at timestamp', () => {
      const data = { updated_at: 1704067200 };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const timestamp = (resolver as any).extractTimestamp(data);

      expect(timestamp).toBe(1704067200);
    });

    it('should extract created_at timestamp when updated_at missing', () => {
      const data = { created_at: 1704067200 };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const timestamp = (resolver as any).extractTimestamp(data);

      expect(timestamp).toBe(1704067200);
    });

    it('should extract timestamp field when others missing', () => {
      const data = { timestamp: 1704067200 };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ts = (resolver as any).extractTimestamp(data);

      expect(ts).toBe(1704067200);
    });

    it('should extract completed_at for delivery timestamps', () => {
      const data = { completed_at: 1704067200 };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const timestamp = (resolver as any).extractTimestamp(data);

      expect(timestamp).toBe(1704067200);
    });

    it('should return 0 when no timestamp field exists', () => {
      const data = { id: '123', status: 'pending' };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const timestamp = (resolver as any).extractTimestamp(data);

      expect(timestamp).toBe(0);
    });
  });

  describe('ConflictResolution type', () => {
    it('should return correctly typed result', () => {
      const result: ConflictResolution = {
        localWins: true,
        reason: 'Local change is more recent',
        localTimestamp: 1704067300,
        serverTimestamp: 1704067200,
      };

      expect(result.localWins).toBe(true);
      expect(result.reason).toBeTruthy();
      expect(typeof result.localTimestamp).toBe('number');
      expect(typeof result.serverTimestamp).toBe('number');
    });
  });
});
