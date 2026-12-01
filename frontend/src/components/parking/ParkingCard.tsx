import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Zap } from 'lucide-react';
import { ParkingListing } from '../../types/parking';
import { Rating } from '../common/Rating';
import { PriceDisplay } from '../common/PriceDisplay';
import { FavoriteButton } from '../common/FavoriteButton';
import { AmenityList } from './AmenityList';

const VARIED_PARKING_PHOTOS: Record<string, string> = {
  khilkhet: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
  dhanmondi: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80',
  'bashundhara r/a': 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
  farmgate: 'https://images.unsplash.com/photo-1621929747188-0b4dc28498d2?auto=format&fit=crop&w=800&q=80',
  gulshan: 'https://images.unsplash.com/photo-1567449303078-57ad995bd17a?auto=format&fit=crop&w=800&q=80',
  banani: 'https://images.unsplash.com/photo-1545179605-1296651e9d43?auto=format&fit=crop&w=800&q=80'
};

const FALLBACK_GALLERY = Object.values(VARIED_PARKING_PHOTOS);

function getListingPhoto(listing: ParkingListing): string {
  const areaKey = (listing.area || '').trim().toLowerCase();
  if (VARIED_PARKING_PHOTOS[areaKey]) {
    return VARIED_PARKING_PHOTOS[areaKey];
  }
  if (listing.photos && listing.photos.length > 0 && listing.photos[0]) {
    return listing.photos[0];
  }
  const seed = String(listing.listingId || listing.title || '');
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_GALLERY[hash % FALLBACK_GALLERY.length];
}

interface ParkingCardProps {
  listing: ParkingListing;
  highlighted?: boolean;
  variant?: 'grid' | 'horizontal';
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({
  listing,
  highlighted = false,
  variant = 'grid',
  onMouseEnter,
  onMouseLeave
}) => {
  const hasEv = listing.amenities.some(
    (a) => a.toLowerCase() === 'evcharging' || a.toLowerCase() === 'ev'
  );

  const photo = getListingPhoto(listing);

  if (variant === 'horizontal') {
    const dailyRate = listing.pricePerDay || Math.round(listing.pricePerHour * 8);

    return (
      <div
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className={`group relative flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden border transition-all duration-200 p-3.5 gap-4 ${
          highlighted
            ? 'border-blue-600 shadow-lg ring-2 ring-blue-600/15'
            : 'border-slate-200/90 hover:border-blue-300 hover:shadow-md'
        }`}
      >
        {/* Left Photo */}
        <div className="relative w-full sm:w-48 md:w-52 aspect-[16/10] sm:aspect-auto sm:h-36 rounded-xl overflow-hidden bg-slate-100 shrink-0">
          <img
            src={photo}
            alt={listing.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase backdrop-blur-md shadow-xs ${
                listing.parkingType === 'BASEMENT'
                  ? 'bg-emerald-600/90 text-white'
                  : 'bg-slate-900/85 text-white'
              }`}
            >
              {listing.parkingType}
            </span>
          </div>

          <div className="absolute top-2 right-2 z-10">
            <FavoriteButton listingId={listing.listingId} size="sm" />
          </div>
        </div>

        {/* Middle Info */}
        <Link
          to={`/parking/${listing.listingId}`}
          className="flex-1 min-w-0 flex flex-col justify-between py-0.5 focus:outline-none"
        >
          <div>
            <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
              {listing.title}
            </h3>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
              <Rating rating={listing.rating} reviewCount={listing.reviewCount} size="sm" />
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {listing.area}, {listing.city}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <AmenityList amenities={listing.amenities} maxDisplay={4} size="sm" />
          </div>
        </Link>

        {/* Right Price & Reserve CTA */}
        <div className="sm:w-36 shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-3 sm:pt-0 sm:pl-4 border-t sm:border-t-0 sm:border-l border-slate-100">
          <div className="sm:text-right">
            <div className="flex items-baseline sm:justify-end gap-0.5">
              <span className="text-xl font-black text-slate-900">৳{listing.pricePerHour}</span>
              <span className="text-xs font-semibold text-slate-500">/hr</span>
            </div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">
              ৳{dailyRate} <span className="font-medium text-slate-400">/day</span>
            </div>
          </div>

          <Link
            to={`/parking/${listing.listingId}`}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-500/20 transition whitespace-nowrap text-center sm:w-full"
          >
            Reserve Spot
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`group relative flex flex-col bg-white rounded-2xl overflow-hidden border transition-all duration-300 ${
        highlighted
          ? 'border-blue-500 shadow-xl ring-2 ring-blue-500/20 translate-y-[-2px]'
          : 'border-slate-200/80 hover:border-slate-300 hover:shadow-lg hover:-translate-y-1'
      }`}
    >
      {/* Photo Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={photo}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Favorite Button */}
        <div className="absolute top-3 right-3 z-10">
          <FavoriteButton listingId={listing.listingId} size="md" />
        </div>

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900/85 text-white backdrop-blur-md shadow-sm">
            {listing.parkingType}
          </span>
          {hasEv && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600/90 text-white backdrop-blur-md shadow-sm">
              <Zap className="w-3 h-3 fill-emerald-200 text-emerald-200" />
              EV Fast Bay
            </span>
          )}
        </div>

        {/* Distance Pill */}
        {listing.distance !== undefined && (
          <div className="absolute bottom-3 left-3 z-10 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-slate-700 shadow-sm flex items-center gap-1">
            <MapPin className="w-3 h-3 text-blue-600" />
            <span>{listing.distance.toFixed(1)} km away</span>
          </div>
        )}
      </div>

      {/* Content Container */}
      <Link
        to={`/parking/${listing.listingId}`}
        className="flex flex-col flex-grow p-4 focus:outline-none"
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-semibold text-slate-900 text-base group-hover:text-blue-600 transition-colors line-clamp-1">
            {listing.title}
          </h3>
          <Rating rating={listing.rating} reviewCount={listing.reviewCount} size="sm" />
        </div>

        <p className="text-xs text-slate-500 flex items-center gap-1 mb-3 line-clamp-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {listing.area}, {listing.city}
          </span>
        </p>

        {/* Amenities preview */}
        <div className="mb-4">
          <AmenityList amenities={listing.amenities} maxDisplay={3} size="sm" />
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
          <PriceDisplay
            pricePerHour={listing.pricePerHour}
            pricePerDay={listing.pricePerDay}
            size="md"
          />
          <span className="inline-flex items-center text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
            Book Spot &rarr;
          </span>
        </div>
      </Link>
    </div>
  );
};