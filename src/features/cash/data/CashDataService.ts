/**
 * Cash Data Service
 *
 * Provides offline-first data operations for cash transaction entities.
 * All data operations write through to SQLite database immediately.
 *
 * **ASYNC MIGRATION:** All repository calls now use async/await (Story 0.4).
 *
 * @reference Story 2.3: Offline Data Storage - Task 2
 * @reference Story 0.4: Database Service Migration
 */

import { BaseRepository } from '@/services/database/repositories/BaseRepository';
import type { CashTransaction, InsertResult } from '@/services/database/types';

/**
 * Cash Transaction Repository extending BaseRepository
 * Required since BaseRepository cannot be instantiated directly (abstract)
 */
class CashTransactionRepository extends BaseRepository<CashTransaction> {
  constructor() {
    super('cash_transactions');
  }
}

/**
 * Maximum retry attempts for transient database lock errors
 */
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 100;

/**
 * Cash Data Service
 *
 * Singleton service for cash transaction data operations.
 */
export class CashDataService {
  private static instance: CashDataService;
  private cashRepo: CashTransactionRepository;

  private constructor() {
    this.cashRepo = new CashTransactionRepository();
  }

  public static getInstance(): CashDataService {
    if (!CashDataService.instance) {
      CashDataService.instance = new CashDataService();
    }
    return CashDataService.instance;
  }

  public static resetInstance(): void {
    CashDataService.instance = null as any;
  }

  /**
   * Get all transactions for a delivery
   */
  public async getTransactionsByDelivery(deliveryId: string): Promise<CashTransaction[]> {
    try {
      return await this.withRetry(() =>
        this.cashRepo.findBy('delivery_id', deliveryId)
      );
    } catch (error) {
      this.handleError(error as Error, 'getTransactionsByDelivery');
      return [];
    }
  }

  /**
   * Create a new cash transaction
   */
  public async createTransaction(
    transactionData: Omit<CashTransaction, 'id' | 'created_at'>
  ): Promise<InsertResult> {
    return await this.withRetry(() => {
      const now = Math.floor(Date.now() / 1000);
      return this.cashRepo.insert({
        ...transactionData,
        created_at: now,
      } as Omit<CashTransaction, 'id'>);
    });
  }

  /**
   * Record a payment
   */
  public async recordPayment(
    deliveryId: string,
    amount: number
  ): Promise<InsertResult> {
    return this.createTransaction({
      delivery_id: deliveryId,
      transaction_type: 'payment',
      amount,
    });
  }

  /**
   * Record a refund
   */
  public async recordRefund(
    deliveryId: string,
    amount: number
  ): Promise<InsertResult> {
    return this.createTransaction({
      delivery_id: deliveryId,
      transaction_type: 'refund',
      amount,
    });
  }

  /**
   * Record change given
   */
  public async recordChangeGiven(
    deliveryId: string,
    amount: number
  ): Promise<InsertResult> {
    return this.createTransaction({
      delivery_id: deliveryId,
      transaction_type: 'change_given',
      amount,
    });
  }

  /**
   * Get total payments for a delivery
   */
  public async getTotalPayments(deliveryId: string): Promise<number> {
    try {
      const transactions = await this.getTransactionsByDelivery(deliveryId);
      return transactions
        .filter(t => t.transaction_type === 'payment')
        .reduce((sum, t) => sum + t.amount, 0);
    } catch (error) {
      this.handleError(error as Error, 'getTotalPayments');
      return 0;
    }
  }

  /**
   * Get total refunds for a delivery
   */
  public async getTotalRefunds(deliveryId: string): Promise<number> {
    try {
      const transactions = await this.getTransactionsByDelivery(deliveryId);
      return transactions
        .filter(t => t.transaction_type === 'refund')
        .reduce((sum, t) => sum + t.amount, 0);
    } catch (error) {
      this.handleError(error as Error, 'getTotalRefunds');
      return 0;
    }
  }

  private async withRetry<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;
    for (let attempt = 0; attempt < MAX_RETRY_ATTEMPTS; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        const errorCode = (error as any).code;
        if (
          attempt < MAX_RETRY_ATTEMPTS - 1 &&
          (errorCode === 'SQLITE_LOCKED' ||
           errorCode === 'SQLITE_BUSY' ||
           lastError.message.includes('locked'))
        ) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (attempt + 1)));
          continue;
        }
        throw error;
      }
    }
    throw lastError || new Error('Operation failed');
  }

  private handleError(error: Error, operation: string): void {
    console.error(`[CashDataService] Error in ${operation}:`, {
      message: error.message,
      code: (error as any).code,
    });
  }
}

export default CashDataService;
