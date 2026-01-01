/**
 * Cash Data Service Tests
 *
 * @reference Story 2.3: Offline Data Storage - Task 2
 */

import { CashDataService } from '../CashDataService';
import { BaseRepository } from '@/services/database/repositories/BaseRepository';
import type { CashTransaction } from '@/services/database/types';

jest.mock('@/services/database/repositories/BaseRepository');

describe('CashDataService', () => {
  let service: CashDataService;
  let mockCashRepo: jest.Mocked<BaseRepository<CashTransaction>>;

  beforeEach(() => {
    jest.clearAllMocks();
    CashDataService.resetInstance();

    mockCashRepo = {
      findBy: jest.fn(),
      insert: jest.fn(),
    } as any;

    (BaseRepository as any).mockImplementation(() => mockCashRepo);
    service = CashDataService.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = CashDataService.getInstance();
      const instance2 = CashDataService.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('getTransactionsByDelivery', () => {
    it('should return transactions for delivery', async () => {
      const mockTransactions: CashTransaction[] = [
        {
          id: 1,
          delivery_id: 'del-123',
          transaction_type: 'payment',
          amount: 1000,
          created_at: 1704067200,
        },
      ];
      mockCashRepo.findBy.mockReturnValue(mockTransactions);

      const result = await service.getTransactionsByDelivery('del-123');

      expect(result).toEqual(mockTransactions);
    });

    it('should return empty array if no transactions', async () => {
      mockCashRepo.findBy.mockReturnValue([]);

      const result = await service.getTransactionsByDelivery('del-123');

      expect(result).toEqual([]);
    });
  });

  describe('recordPayment', () => {
    it('should create payment transaction', async () => {
      mockCashRepo.insert.mockReturnValue({
        insertId: 1,
        rowsAffected: 1,
      });

      const result = await service.recordPayment('del-123', 1000);

      expect(result.insertId).toBe(1);
      expect(mockCashRepo.insert).toHaveBeenCalled();
    });
  });

  describe('recordRefund', () => {
    it('should create refund transaction', async () => {
      mockCashRepo.insert.mockReturnValue({
        insertId: 2,
        rowsAffected: 1,
      });

      const result = await service.recordRefund('del-123', 500);

      expect(result.insertId).toBe(2);
    });
  });

  describe('getTotalPayments', () => {
    it('should sum all payments for delivery', async () => {
      const mockTransactions: CashTransaction[] = [
        {
          id: 1,
          delivery_id: 'del-123',
          transaction_type: 'payment',
          amount: 1000,
          created_at: 1704067200,
        },
        {
          id: 2,
          delivery_id: 'del-123',
          transaction_type: 'payment',
          amount: 500,
          created_at: 1704067200,
        },
        {
          id: 3,
          delivery_id: 'del-123',
          transaction_type: 'refund',
          amount: 200,
          created_at: 1704067200,
        },
      ];
      mockCashRepo.findBy.mockReturnValue(mockTransactions);

      const result = await service.getTotalPayments('del-123');

      expect(result).toBe(1500);
    });
  });

  describe('getTotalRefunds', () => {
    it('should sum all refunds for delivery', async () => {
      const mockTransactions: CashTransaction[] = [
        {
          id: 1,
          delivery_id: 'del-123',
          transaction_type: 'refund',
          amount: 100,
          created_at: 1704067200,
        },
        {
          id: 2,
          delivery_id: 'del-123',
          transaction_type: 'refund',
          amount: 50,
          created_at: 1704067200,
        },
      ];
      mockCashRepo.findBy.mockReturnValue(mockTransactions);

      const result = await service.getTotalRefunds('del-123');

      expect(result).toBe(150);
    });
  });
});
