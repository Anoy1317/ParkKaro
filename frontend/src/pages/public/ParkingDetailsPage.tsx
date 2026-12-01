import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { parkingApi } from '../../api/parking';
import { reviewsApi } from '../../api/reviews';
import { ParkingListing, AvailabilityCheckResponse } from '../../types/parking';
import { Review } from '../../types/review';
import { Rating } from '../../components/common/Rating';
import { FavoriteButton } from '../../components/common/FavoriteButton';
import { ErrorState } from '../../components/common/ErrorState';
import {
  MapPin,
  ShieldCheck,
  Zap,
  Calendar,
  Clock,
  Car,
  ChevronLeft,
  Share2,
  MessageSquare,
  CheckCircle2,
  Camera,
  Sun,
  Building2,
  QrCode,
  Images,
  X
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

function formatHourLabel(hour: number): string {
  if (hour === 0) return '12:00 AM (00:00)';
  if (hour === 24) return '12:00 AM Next Day (24:00)';
  if (hour === 12) return '12:00 PM (12:00)';
  if (hour < 12) return `${String(hour).padStart(2, '0')}:00 AM`;
  return `${String(hour - 12).padStart(2, '0')}:00 PM`;
}

const START_TIME_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  value: `${String(h).padStart(2, '0')}:00`,
  label: formatHourLabel(h)
}));

const END_TIME_OPTIONS = Array.from({ length: 24 }, (_, idx) => {
  const h = idx + 1;
  return {
    value: h === 24 ? '24:00' : `${String(h).padStart(2, '0')}:00`,
    label: formatHourLabel(h)
  };
});

function getAmenityMeta(amenity: string): { label: string; icon: React.ReactNode } {
  const key = amenity.toLowerCase();
  if (key.includes('cover') || key.includes('roof') || key.includes('shelter')) {
    return { label: 'Covered / Roof', icon: <Building2 className="w-4 h-4 text-blue-600 shrink-0" /> };
  }
  if (key.includes('cctv') || key.includes('camera')) {
    return { label: 'CCTV Monitored', icon: <Camera className="w-4 h-4 text-blue-600 shrink-0" /> };
  }
  if (key.includes('security') || key.includes('guard')) {
    return { label: '24/7 Security Guard', icon: <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" /> };
  }
  if (key.includes('ev') || key.includes('charg')) {
    return { label: 'EV Fast Charging', icon: <Zap className="w-4 h-4 text-blue-600 shrink-0" /> };
  }
  if (key.includes('light') || key.includes('lit')) {
    return { label: 'Well Lit / Floodlights', icon: <Sun className="w-4 h-4 text-blue-600 shrink-0" /> };
  }
  const formatted = amenity
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
  return { label: formatted, icon: <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> };
}

export const ParkingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [listing, setListing] = useState<ParkingListing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Reservation Form State (24-Hour + Full Day support)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('14:00');
  const [isFullDay, setIsFullDay] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityCheckResponse | null>(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  const effectiveStartTime = isFullDay ? '00:00' : startTime;
  const effectiveEndTime = isFullDay ? '24:00' : endTime;

  const loadListingData = () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    Promise.all([parkingApi.getById(id), reviewsApi.getByListing(id)])
      .then(([listingData, reviewList]) => {
        setListing(listingData);
        setReviews(reviewList);
      })
      .catch((err) => {
        console.error(err);
        setError(err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadListingData();
  }, [id]);

  // Keep endTime strictly after startTime
  const handleStartTimeChange = (newStart: string) => {
    setStartTime(newStart);
    const sHour = parseInt(newStart.split(':')[0], 10);
    const eHour = parseInt(endTime.split(':')[0], 10);
    if (eHour <= sHour) {
      const nextEnd = Math.min(24, sHour + 1);
      setEndTime(nextEnd === 24 ? '24:00' : `${String(nextEnd).padStart(2, '0')}:00`);
    }
  };

  // Check availability when date, times, or full-day toggle change
  useEffect(() => {
    if (!id || !listing) return;
    setCheckingAvailability(true);
    const queryEndTime = effectiveEndTime === '24:00' ? '23:30' : effectiveEndTime;
    parkingApi
      .checkAvailability(id, selectedDate, effectiveStartTime, queryEndTime)
      .then((res) => setAvailability(res))
      .catch((e) => {
        console.warn('Availability check note:', e);
        setAvailability(null);
      })
      .finally(() => setCheckingAvailability(false));
  }, [id, selectedDate, effectiveStartTime, effectiveEndTime, listing]);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <ErrorState
          error={error}
          onRetry={loadListingData}
          title="Parking Listing Unavailable"
        />
        <div className="text-center mt-4">
          <Link to="/search" className="text-sm font-semibold text-blue-600 hover:underline">
            ← Return to Search
          </Link>
        </div>
      </div>
    );
  }

  if (loading || !listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="aspect-[16/9] bg-slate-200 rounded-2xl animate-pulse" />
            <div className="h-24 bg-slate-100 rounded-2xl animate-pulse" />
          </div>
          <div className="lg:col-span-4">
            <div className="h-96 bg-slate-100 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const startHour = parseInt(effectiveStartTime.split(':')[0], 10);
  const endHour = parseInt(effectiveEndTime.split(':')[0], 10);
  const durationHours = isFullDay ? 24 : Math.max(1, endHour - startHour);
  const useDailyRate =
    (isFullDay || durationHours >= 24) && Boolean(listing.pricePerDay && listing.pricePerDay > 0);
  const baseAmount = useDailyRate
    ? listing.pricePerDay!
    : listing.pricePerHour * durationHours;
  const platformFee = Math.round(baseAmount * 0.1);
  const totalAmount = baseAmount + platformFee;
  const fullDaySavings =
    listing.pricePerDay && listing.pricePerDay < listing.pricePerHour * 24
      ? listing.pricePerHour * 24 - listing.pricePerDay
      : 0;

  const hourlySlots = availability
    ? (() => {
        const onTheHour = availability.slots.filter((s) => s.time.endsWith(':00'));
        return onTheHour.length > 0 ? onTheHour.slice(0, 24) : availability.slots.slice(0, 24);
      })()
    : [];

  const galleryPhotos = [
    listing.photos?.[0] ||
      'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
    listing.photos?.[1] ||
      'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80',
    listing.photos?.[2] ||
      'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80',
    ...(listing.photos?.slice(3) || [])
  ];

  const hostDisplayName = listing.hostName || 'Verified ParkKaro Host';
  const hostInitials = hostDisplayName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleProceedToCheckout = () => {
    const params = new URLSearchParams({
      date: selectedDate,
      startTime: effectiveStartTime,
      endTime: effectiveEndTime,
      fullDay: isFullDay ? '1' : '0'
    });
    navigate(`/checkout/${listing.listingId}?${params.toString()}`);
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Back Link */}
        <div className="mb-3">
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to search results</span>
          </Link>
        </div>

        {/* Title, Badges, Address & Share/Save Actions */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              {listing.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mt-2.5">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200/80 text-slate-800 uppercase tracking-wide">
                {listing.parkingType} BAY
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200/80">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>Open 24 Hours</span>
              </span>
              {listing.amenities.includes('evCharging') && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Zap className="w-3 h-3" />
                  <span>EV Fast Charger</span>
                </span>
              )}
              <div className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/80">
                <Rating rating={listing.rating} reviewCount={listing.reviewCount} size="sm" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 ml-0.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>
                  {listing.address}, {listing.area}, {listing.city}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                showToast('Link copied to clipboard!', 'success');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
            <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl px-1.5 py-1 shadow-2xs">
              <FavoriteButton listingId={listing.listingId} size="sm" />
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout: Left Gallery + Details (65%) | Right Sticky Booking Card (35%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* 3-Photo Bento Gallery */}
            <div className="relative grid grid-cols-1 md:grid-cols-12 gap-3 rounded-3xl overflow-hidden">
              <div className="md:col-span-8 aspect-[16/10] overflow-hidden bg-slate-200 rounded-2xl">
                <img
                  src={galleryPhotos[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover hover:scale-103 transition duration-500"
                />
              </div>
              <div className="hidden md:grid md:col-span-4 grid-rows-2 gap-3">
                <div className="overflow-hidden bg-slate-200 rounded-2xl">
                  <img
                    src={galleryPhotos[1]}
                    alt="Parking Bay"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="relative overflow-hidden bg-slate-200 rounded-2xl">
                  <img
                    src={galleryPhotos[2]}
                    alt="Entry View"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPhotoModal(true)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-xs font-bold shadow-md border border-slate-200/80 transition cursor-pointer"
                  >
                    <Images className="w-3.5 h-3.5 text-slate-700" />
                    <span>View all photos</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Host Banner Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center ring-4 ring-blue-500/15 shrink-0">
                  {hostInitials || 'PH'}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <span>Hosted by {hostDisplayName}</span>
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    NID Verified Host • 24/7 Gate Access • Responds within 10 mins
                  </p>
                </div>
              </div>

              <Link
                to={`/driver/messages?to=${listing.hostId}&listingId=${listing.listingId}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Contact Host</span>
              </Link>
            </div>

            {/* About & Amenities Side-by-Side on Desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* About This Parking Space + Compatible Vehicles */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 mb-2.5">
                    About This Parking Space
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {listing.description}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                    Compatible Vehicles
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {listing.vehicleTypes.map((v) => (
                      <span
                        key={v}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/70 border border-blue-100 text-xs font-bold text-slate-800"
                      >
                        <Car className="w-3.5 h-3.5 text-blue-600" />
                        <span>{v}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Amenities & Security (2x2 Soft Blue Tile Grid) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 mb-4">
                    Amenities &amp; Security
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {listing.amenities.map((amenity) => {
                      const meta = getAmenityMeta(amenity);
                      return (
                        <div
                          key={amenity}
                          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-blue-50/60 border border-blue-100/80 text-xs font-semibold text-slate-800"
                        >
                          {meta.icon}
                          <span className="truncate">{meta.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed mt-5 pt-4 border-t border-slate-100">
                  Physically verified by our Dhaka operations team. Caretaker &amp; security guard
                  equipped for instant 24/7 QR pass entry.
                </p>
              </div>
            </div>

            {/* 24-Hour Space Availability */}
            {availability && hourlySlots.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Hourly Space Availability
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Total bay capacity: {availability.capacity} spaces • Open 00:00 – 24:00
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full border ${
                      availability.requestedRange.isAvailable
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                        : 'text-rose-700 bg-rose-50 border-rose-200'
                    }`}
                  >
                    {availability.requestedRange.isAvailable ? 'Selected Slot Available' : 'Busy'}
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                  {hourlySlots.map((slot) => {
                    const slotHr = parseInt(slot.time.split(':')[0], 10);
                    const isWithinRange = isFullDay || (slotHr >= startHour && slotHr < endHour);

                    return (
                      <div
                        key={slot.time}
                        className={`p-2 rounded-xl text-center border transition ${
                          isWithinRange
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : slot.available > 0
                            ? 'bg-blue-50/40 border-slate-200/90 text-slate-800'
                            : 'bg-rose-50 border-rose-200 text-rose-500 opacity-60'
                        }`}
                      >
                        <span className="text-[11px] font-bold block">{slot.time}</span>
                        <span
                          className={`text-[9px] block ${
                            isWithinRange ? 'text-blue-100' : 'text-slate-400'
                          }`}
                        >
                          {slot.available} free
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Driver Reviews */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">Driver Reviews</h2>
                  <div className="mt-1">
                    <Rating rating={listing.rating} reviewCount={reviews.length} size="md" />
                  </div>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500">No reviews yet for this parking space.</p>
              ) : (
                <div className="space-y-4 divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div key={rev.reviewId} className="pt-4 first:pt-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={
                              rev.userAvatar ||
                              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'
                            }
                            alt={rev.userName}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString('en-BD', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <Rating rating={rev.rating} showText={false} size="sm" />
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Reservation Card (4 cols) */}
          <div className="lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xl shadow-slate-900/5 space-y-5">
              {/* Price Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black text-slate-900">৳{listing.pricePerHour}</span>
                  <span className="text-xs font-semibold text-slate-500">/hour</span>
                </div>
                {listing.pricePerDay && (
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
                    ৳{listing.pricePerDay} /full day
                  </span>
                )}
              </div>

              {/* Segmented Hourly | Full Day (24h) Toggle */}
              <div>
                <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-full border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setIsFullDay(false)}
                    className={`py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                      !isFullDay
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Hourly
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullDay(true)}
                    className={`py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                      isFullDay
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Full Day (24h)
                  </button>
                </div>

                {isFullDay && (
                  <div className="mt-2.5 flex items-center justify-between px-3 py-2 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px]">
                    <span className="font-semibold text-blue-800">Locks bay 00:00 – 24:00</span>
                    {fullDaySavings > 0 && (
                      <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Save ৳{fullDaySavings}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Date & Time Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Select Date
                  </label>
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 transition">
                    <Calendar className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Start Time
                    </label>
                    <div
                      className={`flex items-center border rounded-xl px-2.5 py-2.5 transition ${
                        isFullDay
                          ? 'bg-slate-100 border-slate-200 opacity-60'
                          : 'bg-slate-50 border-slate-200 focus-within:border-blue-600'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 text-blue-600 mr-1.5 shrink-0" />
                      <select
                        value={effectiveStartTime}
                        disabled={isFullDay}
                        onChange={(e) => handleStartTimeChange(e.target.value)}
                        className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer disabled:cursor-not-allowed"
                      >
                        {START_TIME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      End Time
                    </label>
                    <div
                      className={`flex items-center border rounded-xl px-2.5 py-2.5 transition ${
                        isFullDay
                          ? 'bg-slate-100 border-slate-200 opacity-60'
                          : 'bg-slate-50 border-slate-200 focus-within:border-blue-600'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 text-blue-600 mr-1.5 shrink-0" />
                      <select
                        value={effectiveEndTime}
                        disabled={isFullDay}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none cursor-pointer disabled:cursor-not-allowed"
                      >
                        {END_TIME_OPTIONS.filter(
                          (opt) => parseInt(opt.value.split(':')[0], 10) > startHour
                        ).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Itemized Price Breakdown */}
              <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>
                    {useDailyRate
                      ? 'Full Day Parking Rate (24 hrs)'
                      : `৳${listing.pricePerHour} × ${durationHours} ${
                          durationHours === 1 ? 'hour' : 'hours'
                        }`}
                  </span>
                  <span className="font-bold text-slate-900">৳{baseAmount}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform fee (10%)</span>
                  <span className="font-bold text-slate-900">৳{platformFee}</span>
                </div>
                <div className="pt-3 border-t border-slate-200/80 flex justify-between items-baseline">
                  <span className="text-sm font-extrabold text-slate-900">Total</span>
                  <span className="text-2xl font-black text-blue-600">৳{totalAmount}</span>
                </div>
              </div>

              {/* Reserve CTA */}
              <button
                type="button"
                onClick={handleProceedToCheckout}
                disabled={Boolean(
                  checkingAvailability || (availability && !availability.requestedRange.isAvailable)
                )}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-full font-bold text-sm shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 cursor-pointer flex items-center justify-center gap-2"
              >
                {checkingAvailability ? (
                  <span>Checking availability...</span>
                ) : availability && !availability.requestedRange.isAvailable ? (
                  <span>Slot Unavailable</span>
                ) : (
                  <span>{isFullDay ? 'Reserve Full Day (24h)' : 'Reserve Space Now'}</span>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 font-medium">
                <QrCode className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Instant QR verification issued after checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View All Photos Modal */}
      {showPhotoModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowPhotoModal(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Photos — {listing.title}
              </h3>
              <button
                type="button"
                onClick={() => setShowPhotoModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {galleryPhotos.map((src, idx) => (
                <img
                  key={`${src}-${idx}`}
                  src={src}
                  alt={`${listing.title} photo ${idx + 1}`}
                  className="w-full aspect-[16/10] object-cover rounded-2xl border border-slate-200"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};