import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterState } from '../../components/search/FilterPanel';
import { ParkingCard } from '../../components/parking/ParkingCard';
import { MapPanel } from '../../components/parking/MapPanel';
import { ErrorState } from '../../components/common/ErrorState';
import { parkingApi } from '../../api/parking';
import { ParkingListing, ParkingType, VehicleType } from '../../types/parking';
import {
  MapPin,
  Calendar,
  Zap,
  ShieldCheck,
  RotateCcw,
  Map as MapIcon,
  List,
  ArrowUpDown,
  Car,
  Building2
} from 'lucide-react';

const DHAKA_AREAS = [
  'Gulshan',
  'Banani',
  'Dhanmondi',
  'Uttara',
  'Bashundhara R/A',
  'Motijheel',
  'Mirpur',
  'Mohakhali',
  'Karwan Bazar',
  'Mohammadpur'
];

export const SearchResultsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const areaParam = searchParams.get('area') || '';
  const dateParam = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const vehicleTypeParam = (searchParams.get('vehicleType') as VehicleType) || '';
  const parkingTypeParam = (searchParams.get('parkingType') as ParkingType) || '';
  const sortByParam = (searchParams.get('sortBy') as 'price' | 'rating' | 'distance') || 'rating';

  const [listings, setListings] = useState<ParkingListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeListingId, setActiveListingId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [error, setError] = useState<unknown | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    parkingType: parkingTypeParam,
    vehicleType: vehicleTypeParam,
    minPrice: undefined,
    maxPrice: undefined,
    rating: undefined,
    amenities: []
  });

  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'distance'>(sortByParam);

  const loadListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await parkingApi.search({
        area: areaParam || undefined,
        date: dateParam || undefined,
        parkingType: filters.parkingType || undefined,
        vehicleType: filters.vehicleType || undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        rating: filters.rating,
        amenities: filters.amenities.length > 0 ? filters.amenities.join(',') : undefined,
        sortBy,
        limit: 50
      });
      setListings(res.items);
    } catch (e) {
      console.error('Failed to load listings', e);
      setError(e);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, [areaParam, dateParam, filters, sortBy]);

  const updateUrlParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const toggleAmenity = (amenityKey: string) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenityKey)
        ? prev.amenities.filter((a) => a !== amenityKey)
        : [...prev.amenities, amenityKey]
    }));
  };

  const handlePricePreset = (val: string) => {
    if (!val) {
      setFilters((prev) => ({ ...prev, minPrice: undefined, maxPrice: undefined }));
      return;
    }
    const [minStr, maxStr] = val.split('-');
    setFilters((prev) => ({
      ...prev,
      minPrice: minStr ? Number(minStr) : undefined,
      maxPrice: maxStr ? Number(maxStr) : undefined
    }));
  };

  const currentPricePreset =
    filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? `${filters.minPrice ?? ''}-${filters.maxPrice ?? ''}`
      : '';

  const hasActiveFilters = Boolean(
    areaParam ||
      filters.parkingType ||
      filters.vehicleType ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.amenities.length > 0
  );

  const handleResetFilters = () => {
    setFilters({
      parkingType: '',
      vehicleType: '',
      minPrice: undefined,
      maxPrice: undefined,
      rating: undefined,
      amenities: []
    });
    setSortBy('rating');
    const next = new URLSearchParams(searchParams);
    next.delete('area');
    next.delete('parkingType');
    next.delete('vehicleType');
    setSearchParams(next);
  };

  const hasEv = filters.amenities.includes('evCharging');
  const hasGuard = filters.amenities.includes('security');

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Top Horizontal Filter Pill Bar */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Area Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-blue-400 transition">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <select
                value={areaParam}
                onChange={(e) => updateUrlParam('area', e.target.value)}
                className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="">All Dhaka Areas</option>
                {DHAKA_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-blue-400 transition">
              <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <input
                type="date"
                value={dateParam}
                onChange={(e) => updateUrlParam('date', e.target.value)}
                className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              />
            </div>

            {/* Price Range Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-blue-400 transition">
              <select
                value={currentPricePreset}
                onChange={(e) => handlePricePreset(e.target.value)}
                className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="">Price: Any (৳)</option>
                <option value="0-60">Under ৳60/hr</option>
                <option value="60-100">৳60 – ৳100/hr</option>
                <option value="100-500">৳100+/hr</option>
              </select>
            </div>

            {/* Parking Type Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-blue-400 transition">
              <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <select
                value={filters.parkingType}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    parkingType: e.target.value as ParkingType | ''
                  }))
                }
                className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="">Parking Type (All)</option>
                <option value="COVERED">Covered / Roof</option>
                <option value="BASEMENT">Basement Bay</option>
                <option value="GARAGE">Private Garage</option>
                <option value="OPEN">Open Paved Lot</option>
                <option value="COMMERCIAL">Commercial Complex</option>
              </select>
            </div>

            {/* Vehicle Support Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 hover:border-blue-400 transition">
              <Car className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <select
                value={filters.vehicleType}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    vehicleType: e.target.value as VehicleType | ''
                  }))
                }
                className="text-xs font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="">Vehicle (Any)</option>
                <option value="CAR">Car / Sedan</option>
                <option value="SUV">SUV / MUV</option>
                <option value="EV">Electric Vehicle (EV)</option>
                <option value="BIKE">Motorcycle / Scooter</option>
              </select>
            </div>

            {/* EV Charger Toggle Pill */}
            <button
              type="button"
              onClick={() => toggleAmenity('evCharging')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                hasEv
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>EV Charger</span>
            </button>

            {/* 24/7 Guard Toggle Pill */}
            <button
              type="button"
              onClick={() => toggleAmenity('security')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                hasGuard
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-400'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>24/7 Guard</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold text-slate-500 hover:text-blue-600 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right Controls: Sort + Mobile List/Map Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'price' | 'rating' | 'distance')}
                className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="rating">Sort: Top Rated</option>
                <option value="price">Sort: Lowest Price</option>
                <option value="distance">Sort: Nearest</option>
              </select>
            </div>

            <div className="lg:hidden flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMobileView('list')}
                className={`p-1.5 rounded-lg ${
                  mobileView === 'list' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMobileView('map')}
                className={`p-1.5 rounded-lg ${
                  mobileView === 'map' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500'
                }`}
                title="Map View"
              >
                <MapIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main 50/50 Split-Screen Container */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 w-full flex-grow">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {areaParam ? `Parking in ${areaParam}` : 'All Verified Dhaka Spaces'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {listings.length} verified parking {listings.length === 1 ? 'spot' : 'spots'}
              {dateParam
                ? ` • ${new Date(dateParam).toLocaleDateString('en-BD', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}`
                : ''}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Half: Sticky Map */}
          <div
            className={`lg:col-span-6 sticky top-36 h-[calc(100vh-175px)] min-h-[500px] rounded-2xl overflow-hidden shadow-sm border border-slate-200/80 ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            <MapPanel
              listings={listings}
              activeListingId={activeListingId}
              onSelectListing={setActiveListingId}
            />
          </div>

          {/* Right Half: Horizontal Landscape Listing Cards */}
          <div
            className={`lg:col-span-6 space-y-3.5 ${
              mobileView === 'map' ? 'hidden lg:block' : 'block'
            }`}
          >
            {error ? (
              <ErrorState
                error={error}
                onRetry={loadListings}
                title="Unable to load parking listings"
              />
            ) : loading ? (
              <div className="space-y-3.5">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex gap-4 animate-pulse"
                  >
                    <div className="w-48 h-36 rounded-xl bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-3 py-1">
                      <div className="h-4 bg-slate-200 rounded w-3/4" />
                      <div className="h-3 bg-slate-100 rounded w-1/2" />
                      <div className="h-6 bg-slate-100 rounded w-2/3 mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center shadow-xs">
                <p className="text-sm font-bold text-slate-900">No parking spaces match your filters</p>
                <p className="text-xs text-slate-500 mt-1">
                  Try clearing a filter or selecting another Dhaka neighborhood.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              listings.map((listing) => (
                <ParkingCard
                  key={listing.listingId}
                  listing={listing}
                  variant="horizontal"
                  highlighted={activeListingId === listing.listingId}
                  onMouseEnter={() => setActiveListingId(listing.listingId)}
                  onMouseLeave={() => setActiveListingId(null)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};