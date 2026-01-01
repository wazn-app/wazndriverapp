/**
 * Conflict Resolver
 *
 * Handles conflict resolution for sync operations using last-write-wins strategy.
 * Compares timestamps to determine which version to keep.
 *
 * @reference Story 2.4: Sync Queue Worker - Task 4
 */

/**
 * Conflict resolution result
 */
export interface ConflictResolution {
  localWins: boolean; // true if local data kept, false if server data kept
  reason: string;
  localTimestamp: number;
  serverTimestamp: number;
}

/**
 * Timestamp extraction options
 */
interface TimestampedData {
  updated_at?: number;
  created_at?: number;
  timestamp?: number;
  completed_at?: number;
}

/**
 * Conflict Resolver - Last-write-wins conflict resolution
 *
 * Uses timestamp comparison to resolve conflicts between local and server data.
 * The version with the most recent timestamp wins.
 */
export class ConflictResolver {
  /**
   * Timestamp field priority order (highest to lowest)
   */
  private readonly TIMESTAMP_FIELDS = ['updated_at', 'created_at', 'timestamp', 'completed_at'] as const;

  /**
   * Resolve conflict using last-write-wins with timestamps
   *
   * @param localData - Local data from device
   * @param serverData - Server data from API
   * @returns Conflict resolution result
   */
  resolve(localData: unknown, serverData: unknown): ConflictResolution {
    const localTimestamp = this.extractTimestamp(localData);
    const serverTimestamp = this.extractTimestamp(serverData);

    // Local wins if timestamp is equal (tiebreaker favors local changes)
    const localWins = localTimestamp >= serverTimestamp;

    return {
      localWins,
      reason: localWins
        ? 'Local change is more recent'
        : 'Server change is more recent',
      localTimestamp,
      serverTimestamp,
    };
  }

  /**
   * Extract timestamp from data payload
   *
   * Checks common timestamp fields in priority order:
   * 1. updated_at - Last modification time
   * 2. created_at - Creation time
   * 3. timestamp - Generic timestamp field
   * 4. completed_at - Delivery completion time
   *
   * @param data - Data object that may contain timestamp
   * @returns Unix timestamp or 0 if not found
   */
  private extractTimestamp(data: unknown): number {
    if (data && typeof data === 'object' && data !== null) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const record = data as any;

      // Check each timestamp field in priority order
      for (const field of this.TIMESTAMP_FIELDS) {
        if (field in record && typeof record[field] === 'number') {
          return record[field];
        }
      }
    }

    return 0;
  }

  /**
   * Check if two data versions are in conflict
   *
   * @param localData - Local data
   * @param serverData - Server data
   * @returns true if timestamps differ
   */
  hasConflict(localData: unknown, serverData: unknown): boolean {
    const localTimestamp = this.extractTimestamp(localData);
    const serverTimestamp = this.extractTimestamp(serverData);

    return localTimestamp !== serverTimestamp;
  }

  /**
   * Merge data based on conflict resolution
   *
   * @param localData - Local data
   * @param serverData - Server data
   * @param resolution - Conflict resolution result
   * @returns Merged data object
   */
  merge(localData: unknown, serverData: unknown, resolution: ConflictResolution): unknown {
    if (resolution.localWins) {
      return localData;
    }

    return serverData;
  }
}

export default ConflictResolver;
