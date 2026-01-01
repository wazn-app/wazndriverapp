/**
 * Route Services Module
 *
 * @reference Story 3.1: Route Download & Storage
 * @reference Story 3.2: Delivery List Screen
 * @reference Story 3.3: Delivery Detail View
 */

export { RouteService } from './RouteService';
export type { IRouteFetchResult } from './RouteService';

export { DeliveryListService } from './deliveryListService';
export type {
  DeliveryFilterType,
  IDeliveryListStats,
  IProcessedDelivery,
} from './deliveryListService';

export { DeliveryDetailService } from './deliveryDetailService';
export type {
  ExceptionType,
  IStatusUpdateResult,
  IDeliveryDetail,
} from './deliveryDetailService';
