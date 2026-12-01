import { messagingUserRepository } from '../repositories/conversationRepository';
import { randomUUID as uuidv4 } from 'node:crypto';
import { parkingRepository } from '../repositories/parkingRepository';
import {
  ParkingListing,
  CreateListingInput,
  UpdateListingInput,
  ListingStatus,
} from '../models/ParkingListing';
import { NotFoundError, ForbiddenError, ValidationError } from '../utils/errors';

export const DEFAULT_WEEKLY_AVAILABILITY = {
  monday:    { open: '00:00', close: '24:00' },
  tuesday:   { open: '00:00', close: '24:00' },
  wednesday: { open: '00:00', close: '24:00' },
  thursday:  { open: '00:00', close: '24:00' },
  friday:    { open: '00:00', close: '24:00' },
  saturday:  { open: '00:00', close: '24:00' },
  sunday:    { open: '00:00', close: '24:00' },
};

export class ParkingService {
  /**
   * Create a new parking listing.
   * Host ID is ALWAYS taken from the authenticated user token/session, never from client body.
   */
  async createListing(hostId: string, input: CreateListingInput): Promise<ParkingListing> {
    const timestamp = new Date().toISOString();
    const listingId = `listing_${uuidv4().replace(/-/g, '').substring(0, 12)}`;

    const hasAvailability =
      input.availability && Object.keys(input.availability).length > 0;

    let hostName: string | undefined;
    try {
      const hostUser = await messagingUserRepository.findById(hostId);
      if (hostUser?.name) hostName = hostUser.name;
    } catch {
      // Non-critical
    }

    const newListing: ParkingListing = {
      listingId,
      hostId,
      title: input.title,
      description: input.description,
      address: input.address,
      area: input.area,
      city: input.city || 'Dhaka',
      latitude: input.latitude,
      longitude: input.longitude,
      parkingType: input.parkingType,
      capacity: input.capacity,
      vehicleTypes: input.vehicleTypes,
      pricePerHour: input.pricePerHour,
      pricePerDay: input.pricePerDay,
      monthlyPrice: input.monthlyPrice,
      amenities: input.amenities || [],
      photos: input.photos || [],
      availability: (hasAvailability ? input.availability : DEFAULT_WEEKLY_AVAILABILITY) as any,
      bookingSettings: input.bookingSettings,
      cancellationPolicy: input.cancellationPolicy || 'MODERATE',
      rating: 0,
      reviewCount: 0,
      status: 'ACTIVE',
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    return parkingRepository.create(newListing);
  }

  /**
   * Retrieve a listing by ID.
   * Throws PARKING_LISTING_NOT_FOUND (404) if not found or soft-deleted.
   */
  async getListingById(listingId: string): Promise<ParkingListing> {
    const listing = await parkingRepository.findById(listingId);

    if (!listing || listing.status === 'DELETED') {
      throw new NotFoundError('Parking listing', listingId);
    }

    let hostName = listing.hostName;
    if (!hostName && listing.hostId) {
      try {
        const hostUser = await messagingUserRepository.findById(listing.hostId);
        if (hostUser?.name) hostName = hostUser.name;
      } catch {
        // Non-critical
      }
    }

    const hasAvailability =
      listing.availability && Object.keys(listing.availability).length > 0;

    return {
      ...listing,
      hostName: hostName || 'Verified ParkKaro Host',
      amenities: Array.isArray(listing.amenities)
        ? listing.amenities
        : (typeof listing.amenities === 'object' && listing.amenities
            ? (Object.keys(listing.amenities) as any)
            : []),
      vehicleTypes: Array.isArray(listing.vehicleTypes)
        ? listing.vehicleTypes
        : (typeof listing.vehicleTypes === 'object' && listing.vehicleTypes
            ? (Object.keys(listing.vehicleTypes) as any)
            : []),
      photos: Array.isArray(listing.photos) ? listing.photos : [],
      availability: (hasAvailability ? listing.availability : DEFAULT_WEEKLY_AVAILABILITY) as any,
      rating: typeof listing.rating === 'number' ? listing.rating : 0,
      reviewCount: typeof listing.reviewCount === 'number' ? listing.reviewCount : 0,
      capacity: listing.capacity || (listing as any).totalSlots || (listing as any).availableSlots || 1,
    };
  }

  async updateListing(
    listingId: string,
    userId: string,
    userRole: string,
    input: UpdateListingInput
  ): Promise<ParkingListing> {
    const existing = await this.getListingById(listingId);

    if (existing.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to modify this listing');
    }

    const updated = await parkingRepository.update(listingId, input);
    if (!updated) {
      throw new NotFoundError('Parking listing', listingId);
    }

    return updated;
  }

  async deleteListing(listingId: string, userId: string, userRole: string): Promise<void> {
    const existing = await this.getListingById(listingId);

    if (existing.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to delete this listing');
    }

    await parkingRepository.updateStatus(listingId, 'DELETED');
  }

  async updateStatus(
    listingId: string,
    userId: string,
    userRole: string,
    status: ListingStatus
  ): Promise<ParkingListing> {
    const existing = await this.getListingById(listingId);

    if (existing.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to update this listing status');
    }

    if (status === 'SUSPENDED' && userRole !== 'ADMIN') {
      throw new ForbiddenError('Only administrators can suspend a parking listing');
    }

    if (status === 'DELETED') {
      throw new ValidationError("Use DELETE endpoint to delete a listing");
    }

    const updated = await parkingRepository.updateStatus(listingId, status);
    if (!updated) {
      throw new NotFoundError('Parking listing', listingId);
    }

    return updated;
  }

  async getHostListings(hostId: string): Promise<ParkingListing[]> {
    const listings = await parkingRepository.findByHostId(hostId);
    return listings.filter((item) => item.status !== 'DELETED');
  }

  async listActiveListings(limit = 50): Promise<{ items: ParkingListing[]; pagination: { count: number; limit: number; nextToken: null } }> {
    const items = await parkingRepository.listActive(limit);
    return {
      items,
      pagination: {
        count: items.length,
        limit,
        nextToken: null,
      },
    };
  }
}

export const parkingService = new ParkingService();