


import dotenv from 'dotenv';
import path from 'path';

// Load .env file from backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  // Local data and table namespace. No cloud account or credentials are required.
  localDatabasePath: path.resolve(__dirname, '../../data', process.env.DATABASE_FILE || 'parkkaro.sqlite'),
  localCollectionPrefix: 'parkkaro',

  // App
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Localization (Bangladesh)
  defaultCurrency: process.env.DEFAULT_CURRENCY || 'BDT',
  timezone: process.env.TIMEZONE || 'Asia/Dhaka',
  defaultCity: process.env.DEFAULT_CITY || 'Dhaka',

  // Business
  platformCommissionPercent: parseFloat(process.env.PLATFORM_COMMISSION_PERCENT || '10'),
  taxPercent: parseFloat(process.env.TAX_PERCENT || '0'),

  // Payment
  paymentProvider: (process.env.PAYMENT_PROVIDER || 'MOCK') as
    | 'MOCK'
    | 'BKASH'
    | 'NAGAD'
    | 'SSLCOMMERZ'
    | 'STRIPE',
};

/**
 * Returns a namespace for a local document collection.
 * e.g., tableName('parking') => 'parkkaro-parking'
 */
export function tableName(entity: string): string {
  return `${env.localCollectionPrefix}-${entity}`;
}
