import { IPaymentProvider } from './types';
import { mockPaymentProvider } from './mockProvider';
import { env } from '../../config/env';

/**
 * Factory to retrieve the active payment provider implementation.
 */
export function getPaymentProvider(): IPaymentProvider {
  switch (env.paymentProvider) {
    case 'BKASH':
    case 'NAGAD':
    case 'SSLCOMMERZ':
    case 'STRIPE':
      // Uses mock/sandbox provider locally until live gateway credentials are configured
      return mockPaymentProvider;
    case 'MOCK':
    default:
      return mockPaymentProvider;
  }
}