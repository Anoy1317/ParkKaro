import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { parkingApi } from '../../api/parking';
import { bookingsApi } from '../../api/bookings';
import { paymentsApi } from '../../api/payments';
import { ErrorState } from '../../components/common/ErrorState';
import { ParkingListing } from '../../types/parking';
import { Vehicle } from '../../types/vehicle';
import { VehicleSelector } from '../../components/booking/VehicleSelector';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { ChevronLeft, Lock, CreditCard, Smartphone, Building, CheckCircle2, Clock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';

export const BookingCheckoutPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const initialStart = searchParams.get('startTime') || '10:00';
  const initialEnd = searchParams.get('endTime') || '14:00';
  const initialFullDay =
    searchParams.get('fullDay') === '1' ||
    (initialStart === '00:00' && initialEnd === '24:00');

  const [isFullDay, setIsFullDay] = useState<boolean>(initialFullDay);
  const [listing, setListing] = useState<ParkingListing | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'BKASH' | 'NAGAD' | 'SSLCOMMERZ'>('BKASH');
  const [walletNumber, setWalletNumber] = useState('01711000001');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown | null>(null);
  const [processing, setProcessing] = useState(false);

  const effectiveStartTime = isFullDay ? '00:00' : initialStart;
  const effectiveEndTime = isFullDay ? '24:00' : initialEnd;

  const loadListing = () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    parkingApi
      .getById(id)
      .then((data) => setListing(data))
      .catch((e) => {
        console.error(e);
        setError(e);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadListing();
  }, [id]);

  const startHour = parseInt(effectiveStartTime.split(':')[0], 10);
  const endHour = parseInt(effectiveEndTime.split(':')[0], 10);
  const durationHours = isFullDay ? 24 : Math.max(1, endHour - startHour);

  const handlePayAndConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;

    if (!selectedVehicle) {
      showToast('Please select a vehicle for this reservation', 'error');
      return;
    }

    setProcessing(true);

    try {
      const booking = await bookingsApi.create({
        listingId: listing.listingId,
        vehicleId: selectedVehicle.vehicleId,
        date,
        isFullDay,
        startTime: effectiveStartTime,
        endTime: effectiveEndTime
      });

      // Initiate and confirm sandbox payment in BDT
      try {
        const payment = await paymentsApi.create({
          bookingId: booking.bookingId,
          amount: booking.totalAmount || 176,
          currency: 'BDT',
          provider: paymentMethod
        });
        await paymentsApi.confirm(payment.paymentId, {
          providerRef: `${paymentMethod.toLowerCase()}_sandbox_${Date.now()}`
        });
      } catch (payErr) {
        console.warn('Payment lifecycle auto-confirmation note:', payErr);
      }

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      showToast(
        isFullDay
          ? 'Full Day (24h) booking confirmed! Slot guaranteed.'
          : 'Booking confirmed! Slot guaranteed.',
        'success'
      );
      navigate(`/confirmation/${booking.bookingId}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to complete booking', 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <ErrorState
          error={error}
          onRetry={loadListing}
          title="Listing Information Unavailable"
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
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/4 mx-auto" />
          <div className="h-64 bg-slate-100 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to={`/parking/${listing.listingId}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to parking spot details
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
            Confirm &amp; Reserve Space
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            A local atomic slot lock will be created when you confirm this booking.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Checkout Steps Form */}
          <form onSubmit={handlePayAndConfirm} className="lg:col-span-7 space-y-6">
            {/* Full-Day Toggle Banner */}
            <label
              className={`flex items-start gap-3 p-4 rounded-3xl border cursor-pointer transition select-none shadow-xs ${
                isFullDay
                  ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-600/15'
                  : 'bg-white border-slate-200/80 hover:bg-slate-50'
              }`}
            >
              <input
                type="checkbox"
                checked={isFullDay}
                onChange={(e) => setIsFullDay(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-blue-600 rounded cursor-pointer"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-extrabold text-slate-900">
                    Reserve Full Day Parking (24 Hours: 00:00 – 24:00)
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {isFullDay
                    ? `Full 24-hour slot selected${listing.pricePerDay ? ` at ৳${listing.pricePerDay}/day` : ''}. Uncheck to revert to ${initialStart} – ${initialEnd}.`
                    : `Currently reserving ${initialStart} – ${initialEnd}. Check this box to upgrade to full 24-hour parking${listing.pricePerDay ? ` (৳${listing.pricePerDay}/day)` : ''}.`}
                </p>
              </div>
            </label>

            {/* Step 1: Vehicle Selection */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center">
                  1
                </span>
                <h2 className="text-sm font-bold text-slate-900">Vehicle Assignment</h2>
              </div>

              <VehicleSelector
                selectedVehicleId={selectedVehicle?.vehicleId || ''}
                onSelect={setSelectedVehicle}
                allowedVehicleTypes={listing.vehicleTypes}
              />
            </div>

            {/* Step 2: Bangladesh Payment Method */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center">
                  2
                </span>
                <h2 className="text-sm font-bold text-slate-900">Payment Simulation (Bangladesh Sandbox)</h2>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'BKASH', label: 'bKash', icon: Smartphone },
                  { id: 'NAGAD', label: 'Nagad', icon: Smartphone },
                  { id: 'SSLCOMMERZ', label: 'Card / BD Bank', icon: CreditCard }
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as 'BKASH' | 'NAGAD' | 'SSLCOMMERZ')}
                      className={`p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                        paymentMethod === m.id
                          ? 'bg-blue-50/70 border-blue-600 text-blue-700 ring-2 ring-blue-600/20'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-bold">{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {(paymentMethod === 'BKASH' || paymentMethod === 'NAGAD') && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    {paymentMethod === 'BKASH' ? 'bKash' : 'Nagad'} Wallet Number (+880)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={walletNumber}
                      onChange={(e) => setWalletNumber(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="flex-1 px-3 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl focus:outline-none"
                      required
                    />
                    <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Sandbox Ready
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    Instant MFS sandbox verification • Supports bKash, Nagad &amp; Rocket wallets
                  </span>
                </div>
              )}

              {paymentMethod === 'SSLCOMMERZ' && (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">
                      Visa / Mastercard / NexusPay (SSLCommerz Sandbox)
                    </label>
                    <input
                      type="text"
                      defaultValue="4532 •••• •••• 8910"
                      className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl"
                      disabled
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-slate-400 shrink-0" />
                    <select className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 rounded-xl">
                      <option>BRAC Bank</option>
                      <option>The City Bank</option>
                      <option>Dutch-Bangla Bank (DBBL)</option>
                      <option>Eastern Bank (EBL)</option>
                      <option>Islami Bank Bangladesh</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-slate-500 pt-2">
                <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>256-bit encrypted BDT sandbox transaction • No actual charge in demo mode</span>
              </div>
            </div>

            {/* Confirm CTA */}
            <button
              type="submit"
              disabled={processing || !selectedVehicle}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-2xl font-bold text-base shadow-xl shadow-blue-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {processing ? (
                <span>Securing parking slot...</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {isFullDay ? 'Confirm Full Day (24h) & Generate QR Pass' : 'Confirm & Generate QR Pass'}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Right Summary Sidebar */}
          <div className="lg:col-span-5 sticky top-24">
            <BookingSummary
              listing={listing}
              date={date}
              startTime={effectiveStartTime}
              endTime={effectiveEndTime}
              durationHours={durationHours}
              isFullDay={isFullDay}
            />
          </div>
        </div>
      </div>
    </div>
  );
};