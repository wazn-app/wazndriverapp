/**
 * Manual mock for react-native-quick-sqlite
 * This mock allows testing in Jest environment without native modules
 */

const mockExecute = jest.fn();
const mockOpen = jest.fn();
const mockClose = jest.fn();
const mockDelete = jest.fn();
const mockAttach = jest.fn();
const mockDetach = jest.fn();
const mockTransaction = jest.fn();
const mockExecuteAsync = jest.fn();
const mockExecuteBatch = jest.fn();
const mockExecuteBatchAsync = jest.fn();
const mockLoadFile = jest.fn();
const mockLoadFileAsync = jest.fn();

const QuickSQLiteMock = {
  open: mockOpen,
  close: mockClose,
  delete: mockDelete,
  attach: mockAttach,
  detach: mockDetach,
  transaction: mockTransaction,
  execute: mockExecute,
  executeAsync: mockExecuteAsync,
  executeBatch: mockExecuteBatch,
  executeBatchAsync: mockExecuteBatchAsync,
  loadFile: mockLoadFile,
  loadFileAsync: mockLoadFileAsync,
};

const openMock = jest.fn(() => ({
  close: mockClose,
  delete: mockDelete,
  attach: mockAttach,
  detach: mockDetach,
  transaction: mockTransaction,
  execute: mockExecute,
  executeAsync: mockExecuteAsync,
  executeBatch: mockExecuteBatch,
  executeBatchAsync: mockExecuteBatchAsync,
  loadFile: mockLoadFile,
  loadFileAsync: mockLoadFileAsync,
}));

const typeORMDriverMock = {
  openDatabase: jest.fn(),
};

export const QuickSQLite = QuickSQLiteMock;
export const open = openMock;
export const typeORMDriver = typeORMDriverMock;

export default {
  QuickSQLite: QuickSQLiteMock,
  open: openMock,
  typeORMDriver: typeORMDriverMock,
};

// Export the mock functions for test control
export const __mocks = {
  execute: mockExecute,
  open: mockOpen,
  close: mockClose,
  delete: mockDelete,
  attach: mockAttach,
  detach: mockDetach,
  transaction: mockTransaction,
  executeAsync: mockExecuteAsync,
  executeBatch: mockExecuteBatch,
  executeBatchAsync: mockExecuteBatchAsync,
  loadFile: mockLoadFile,
  loadFileAsync: mockLoadFileAsync,
  openConnection: openMock,
};
