import { BaseRepository } from './baseRepository';
import { ParkingListing, ListingStatus } from '../models/ParkingListing';

export const FULL_24H_AVAILABILITY = {
  monday:    { open: '00:00', close: '24:00' },
  tuesday:   { open: '00:00', close: '24:00' },
  wednesday: { open: '00:00', close: '24:00' },
  thursday:  { open: '00:00', close: '24:00' },
  friday:    { open: '00:00', close: '24:00' },
  saturday:  { open: '00:00', close: '24:00' },
  sunday:    { open: '00:00', close: '24:00' },
};

function normalizeListing(item: ParkingListing): ParkingListing {
  return {
    ...item,
    city: item.city || 'Dhaka',
    // Enforce 24-hour availability across all listings (existing & newly created)
    availability: FULL_24H_AVAILABILITY as any,
  };
}

function isMissingIndexError(error: unknown): boolean {
  const err = error as { name?: string; code?: string; message?: string };
  return (err?.name === 'ValidationException' || err?.code === 'ValidationException') &&
    /index|secondary index/i.test(err.message || '');
}

export class ParkingRepository extends BaseRepository<ParkingListing> {
  constructor() {
    super('parking');
  }

  async create(listing: ParkingListing): Promise<ParkingListing> {
    return this.putItem(normalizeListing(listing));
  }

  async findById(listingId: string): Promise<ParkingListing | null> {
    const item = await this.getItem({ listingId });
    return item ? normalizeListing(item) : null;
  }

  async findByHostId(hostId: string): Promise<ParkingListing[]> {
    try {
      const items = await this.queryItems({
        IndexName: 'hostId-index',
        KeyConditionExpression: 'hostId = :hostId',
        ExpressionAttributeValues: {
          ':hostId': hostId,
        },
      });
      if (items.length > 0) return items.map(normalizeListing);
    } catch (error) {
      if (!isMissingIndexError(error)) throw error;
    }

    const all = await this.scanItems();
    return all.filter((item) => item.hostId === hostId).map(normalizeListing);
  }

  async findByArea(area: string, maxPrice?: number): Promise<ParkingListing[]> {
    try {
      let items: ParkingListing[];
      if (maxPrice !== undefined) {
        items = await this.queryItems({
          IndexName: 'area-price-index',
          KeyConditionExpression: 'area = :area AND pricePerHour <= :maxPrice',
          ExpressionAttributeValues: {
            ':area': area,
            ':maxPrice': maxPrice,
          },
        });
      } else {
        items = await this.queryItems({
          IndexName: 'area-price-index',
          KeyConditionExpression: 'area = :area',
          ExpressionAttributeValues: {
            ':area': area,
          },
        });
      }
      if (items.length > 0) return items.map(normalizeListing);
    } catch (error) {
      if (!isMissingIndexError(error)) throw error;
    }

    const all = await this.scanItems();
    const areaLower = area.toLowerCase();
    return all
      .filter((item) => {
        const matchesArea = (item.area || '').toLowerCase().includes(areaLower);
        const matchesPrice = maxPrice !== undefined ? item.pricePerHour <= maxPrice : true;
        return matchesArea && matchesPrice;
      })
      .map(normalizeListing);
  }

  async findByCity(city: string): Promise<ParkingListing[]> {
    try {
      const items = await this.queryItems({
        IndexName: 'city-index',
        KeyConditionExpression: 'city = :city',
        ExpressionAttributeValues: {
          ':city': city,
        },
      });
      if (items.length > 0) return items.map(normalizeListing);
    } catch (error) {
      if (!isMissingIndexError(error)) throw error;
    }

    const all = await this.scanItems();
    const cityLower = city.toLowerCase();
    return all
      .filter((item) => (item.city || '').toLowerCase() === cityLower)
      .map(normalizeListing);
  }

  async listActive(limit = 100): Promise<ParkingListing[]> {
    const fetchLimit = Math.max(limit, 100);
    try {
      const activePromise = this.queryItems({
        IndexName: 'status-index',
        KeyConditionExpression: '#status = :status',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': 'ACTIVE',
        },
        Limit: fetchLimit,
      });

      const availablePromise = this.queryItems({
        IndexName: 'status-index',
        KeyConditionExpression: '#status = :status',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': 'AVAILABLE',
        },
        Limit: fetchLimit,
      });

      const [activeItems, availableItems] = await Promise.all([activePromise, availablePromise]);
      const combined = [...activeItems, ...availableItems];

      if (combined.length > 0) {
        const seen = new Set<string>();
        const unique: ParkingListing[] = [];
        for (const item of combined) {
          if (!seen.has(item.listingId)) {
            seen.add(item.listingId);
            unique.push(normalizeListing(item));
          }
        }
        return unique.slice(0, limit);
      }

      const scanned = await this.scanItems({ Limit: fetchLimit });
      return scanned
        .filter((item) => {
          const s = (item.status || '').toUpperCase();
          return s === 'ACTIVE' || s === 'AVAILABLE' || !item.status;
        })
        .map(normalizeListing)
        .slice(0, limit);
    } catch (error) {
      if (!isMissingIndexError(error)) throw error;
      const scanned = await this.scanItems({ Limit: fetchLimit });
      return scanned
        .filter((item) => {
          const s = (item.status || '').toUpperCase();
          return s === 'ACTIVE' || s === 'AVAILABLE' || !item.status;
        })
        .map(normalizeListing)
        .slice(0, limit);
    }
  }

  async update(listingId: string, data: Partial<ParkingListing>): Promise<ParkingListing | null> {
    const updateExpressions: string[] = ['#updatedAt = :updatedAt'];
    const expressionAttributeNames: Record<string, string> = {
      '#updatedAt': 'updatedAt',
    };
    const expressionAttributeValues: Record<string, any> = {
      ':updatedAt': new Date().toISOString(),
    };

    const allowedFields: (keyof ParkingListing)[] = [
      'title',
      'description',
      'address',
      'area',
      'city',
      'latitude',
      'longitude',
      'parkingType',
      'capacity',
      'vehicleTypes',
      'pricePerHour',
      'pricePerDay',
      'monthlyPrice',
      'amenities',
      'photos',
      'availability',
      'bookingSettings',
      'cancellationPolicy',
      'status',
    ];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        const placeholder = `:${field}`;
        const nameKey = `#${field}`;
        updateExpressions.push(`${nameKey} = ${placeholder}`);
        expressionAttributeNames[nameKey] = field as string;
        expressionAttributeValues[placeholder] = data[field];
      }
    }

    const updated = await this.updateItem(
      { listingId },
      `SET ${updateExpressions.join(', ')}`,
      expressionAttributeNames,
      expressionAttributeValues
    );
    return updated ? normalizeListing(updated) : null;
  }

  async delete(listingId: string): Promise<void> {
    return this.deleteItem({ listingId });
  }

  async updateStatus(listingId: string, status: ListingStatus): Promise<ParkingListing | null> {
    return this.update(listingId, { status });
  }

  async updateRating(listingId: string, rating: number, reviewCount: number): Promise<void> {
    await this.updateItem(
      { listingId },
      'SET #rating = :rating, #reviewCount = :reviewCount, #updatedAt = :updatedAt',
      {
        '#rating': 'rating',
        '#reviewCount': 'reviewCount',
        '#updatedAt': 'updatedAt',
      },
      {
        ':rating': rating,
        ':reviewCount': reviewCount,
        ':updatedAt': new Date().toISOString(),
      }
    );
  }

  async listAll(limit = 200): Promise<ParkingListing[]> {
    const items = await this.scanItems({ Limit: limit });
    return items.map(normalizeListing);
  }
}

export const parkingRepository = new ParkingRepository();