import React from 'react';
import { ParkingListing } from '../../types/parking';
import { ShieldCheck, Info, Clock } from 'lucide-react';

interface BookingSummaryProps {
  listing: ParkingListing;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  isFullDay?: boolean;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  listing,
  date,
  startTime,
  endTime,
  durationHours,
  isFullDay = false
}) => {
  const fullDay = isFullDay || (startTime === '00:00' && endTime === '24:00') || durationHours >= 24;
  const useDailyRate = fullDay && Boolean(listing.pricePerDay && listing.pricePerDay > 0);
  const effectiveDuration = fullDay ? 24 : durationHours;

  const baseAmount = useDailyRate
    ? listing.pricePerDay!
    : listing.pricePerHour * effectiveDuration;
  const platformFee = Math.round(baseAmount * 0.1);
  const tax = 0;
  const totalAmount = baseAmount + platformFee + tax;

  const photo =
    listing.photos?.[0] ||
    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=400&q=80';

  const policyText = {
    FLEXIBLE: 'Free cancellation up to 1 hour before scheduled reservation start.',
    MODERATE: 'Full refund up to 24 hours before start time. 50% refund thereafter.',
    STRICT: '50% refund up to 48 hours before reservation start.'
  }[listing.cancellationPolicy || 'MODERATE'];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-sm font-bold text-slate-900">Price Breakdown</h3>
        {fullDay && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-extrabold">
            <Clock className="w-3 h-3" />
            Full Day (24h)
          </span>
        )}
      </div>

      {/* Listing Mini Card */}
      <div className="flex gap-3 pb-3 border-b border-slate-100">
        <img
          src={photo}
          alt={listing.title}
          className="w-16 h-16 rounded-xl object-cover shrink-0"
        />
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{listing.title}</h4>
          <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{listing.address}</p>
          <div className="mt-1 flex items-center gap-2 text-[10px] font-semibold text-blue-600">
            <span>{listing.parkingType} Bay</span>
            <span>•</span>
            <span>
              {useDailyRate ? `৳${listing.pricePerDay}/day` : `৳${listing.pricePerHour}/hr`}
            </span>
          </div>
        </div>
      </div>

      {/* Reservation Times */}
      <div className="text-xs space-y-1.5 pb-3 border-b border-slate-100">
        <div className="flex justify-between text-slate-600">
          <span>Date</span>
          <span className="font-semibold text-slate-900">
            {new Date(date).toLocaleDateString('en-BD', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Time Slot</span>
          <span className="font-semibold text-slate-900">
            {fullDay
              ? '00:00 – 24:00 (Full Day • 24 hrs)'
              : `${startTime} – ${endTime} (${effectiveDuration} ${effectiveDuration === 1 ? 'hr' : 'hrs'})`}
          </span>
        </div>
      </div>

      {/* Financial Line Items */}
      <div className="space-y-2 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>
            {useDailyRate
              ? 'Full Day Parking Rate (24 hrs)'
              : `Parking fee (৳${listing.pricePerHour} × ${effectiveDuration} ${effectiveDuration === 1 ? 'hr' : 'hrs'})`}
          </span>
          <span className="font-medium text-slate-900">৳{baseAmount}</span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span className="flex items-center gap-1">
            <span>Platform service fee (10%)</span>
          </span>
          <span className="font-medium text-slate-900">৳{platformFee}</span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>VAT / Taxes</span>
          <span className="font-medium text-emerald-600">৳0 (Waived)</span>
        </div>

        <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
          <span className="text-sm font-extrabold text-slate-900">Total Payable</span>
          <span className="text-xl font-black text-blue-600">৳{totalAmount}</span>
        </div>
      </div>

      {/* Cancellation policy note */}
      <div className="pt-2">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start gap-2 text-[11px] text-slate-600">
          <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800 uppercase tracking-wider block text-[10px]">
              {listing.cancellationPolicy} Policy
            </span>
            <span>{policyText}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Atomic 24-hour booking slot lock</span>
      </div>
    </div>
  );
};