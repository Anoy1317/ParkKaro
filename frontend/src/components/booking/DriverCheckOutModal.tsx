import React, { useEffect, useState } from 'react';
import { bookingsApi } from '../../api/bookings';
import { Booking, OvertimeSummary } from '../../types/booking';
import { useToast } from '../../context/ToastContext';
import {
  X,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Smartphone,
  CreditCard,
  LogOut,
  ShieldCheck
} from 'lucide-react';

interface DriverCheckOutModalProps {
  booking: Booking;
  onClose: () => void;
  onCheckedOut: () => void;
}

export const DriverCheckOutModal: React.FC<DriverCheckOutModalProps> = ({
  booking,
  onClose,
  onCheckedOut
}) => {
  const { showToast } = useToast();
  const [summary, setSummary] = useState<OvertimeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'BKASH' | 'NAGAD' | 'SSLCOMMERZ'>('BKASH');
  const [walletNumber, setWalletNumber] = useState('01711000001');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    bookingsApi
      .getOvertime(booking.bookingId)
      .then((data) => {
        if (mounted) setSummary(data);
      })
      .catch((err: any) => {
        if (mounted) setError(err?.message || 'Could not calculate checkout summary');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [booking.bookingId]);

  const handleConfirmCheckOut = async () => {
    if (summary?.requiresExtraPayment && paymentMethod !== 'SSLCOMMERZ' && !walletNumber.trim()) {
      showToast('Please enter your wallet number to settle overtime charges', 'error');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await bookingsApi.checkOut(
        booking.bookingId,
        summary?.requiresExtraPayment
          ? {
              paymentMethod,
              walletNumber: walletNumber.trim()
            }
          : {}
      );
      showToast(result.message, 'success');
      onCheckedOut();
      onClose();
    } catch (err: any) {
      const msg = err?.message || 'Failed to complete check-out';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div
              className={`p-2 rounded-xl ${
                summary?.requiresExtraPayment
                  ? 'bg-rose-100 text-rose-600'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              <LogOut className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Check Out Parking Session</h3>
              <p className="text-[11px] text-slate-500 truncate max-w-[240px]">
                {booking.listingTitle || booking.listingId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center space-y-3 animate-pulse">
            <div className="h-12 bg-slate-100 rounded-2xl" />
            <div className="h-24 bg-slate-100 rounded-2xl" />
          </div>
        ) : error && !summary ? (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        ) : summary ? (
          <>
            {/* Status Banner */}
            {summary.requiresExtraPayment ? (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <div className="flex items-center gap-1.5 text-rose-700 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Overtime Detected ({summary.overtimeMinutes} min past end time)</span>
                </div>
                <p className="text-[11px] text-rose-600 leading-relaxed">
                  After the {summary.gracePeriodMinutes}-min free grace period, extra time is billed in 30-min blocks at{' '}
                  <span className="font-bold">{summary.overtimeMultiplier}×</span> the hourly rate (৳{summary.hourlyRate}/hr).
                </p>
              </div>
            ) : summary.inGracePeriod ? (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Within {summary.gracePeriodMinutes}-Min Free Grace Period ({summary.overtimeMinutes} min)</span>
                </div>
                <p className="text-[11px] text-amber-700">
                  Check out now to avoid 1.5× overtime billing. No extra charge applies!
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>On-Time Check-Out</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  You are checking out within your scheduled slot. No extra fee is due.
                </p>
              </div>
            )}

            {/* Billing Breakdown */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Scheduled End Time</span>
                <span className="font-bold text-slate-800">
                  {booking.endTime.substring(11, 16)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Original Booking Paid</span>
                <span className="font-bold text-slate-800">৳{summary.originalTotalAmount}</span>
              </div>

              {summary.requiresExtraPayment && (
                <>
                  <div className="flex justify-between text-rose-700">
                    <span>
                      Billable Overtime ({summary.billableOvertimeMinutes} min → {summary.billableBlocks}{' '}
                      {summary.billableBlocks === 1 ? 'block' : 'blocks'} × 30m)
                    </span>
                    <span className="font-bold">৳{summary.overtimeBaseAmount}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Platform Fee (10%)</span>
                    <span className="font-semibold">৳{summary.overtimePlatformFee}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-rose-700">
                    <span>Extra Overtime Payable Now</span>
                    <span>৳{summary.overtimeFee}</span>
                  </div>
                </>
              )}
            </div>

            {/* Sandbox Payment Selector when Overtime Fee > 0 */}
            {summary.requiresExtraPayment && (
              <div className="space-y-3">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Settle Overtime Fee via Bangladesh Sandbox
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'BKASH', label: 'bKash', icon: Smartphone },
                    { id: 'NAGAD', label: 'Nagad', icon: Smartphone },
                    { id: 'SSLCOMMERZ', label: 'Card / Bank', icon: CreditCard }
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as 'BKASH' | 'NAGAD' | 'SSLCOMMERZ')}
                        className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                          paymentMethod === m.id
                            ? 'bg-blue-50 border-blue-600 text-blue-700 ring-2 ring-blue-600/20'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[11px] font-bold">{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod !== 'SSLCOMMERZ' && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                      {paymentMethod === 'BKASH' ? 'bKash' : 'Nagad'} Wallet Number
                    </label>
                    <input
                      type="text"
                      value={walletNumber}
                      onChange={(e) => setWalletNumber(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                    />
                  </div>
                )}

                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Instant sandbox overtime settlement • Releases bay &amp; notifies host</span>
                </p>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
                {error}
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                Keep Parked
              </button>
              <button
                type="button"
                onClick={handleConfirmCheckOut}
                disabled={submitting}
                className={`flex-1 py-2.5 text-white font-bold text-xs rounded-xl transition shadow-md cursor-pointer ${
                  summary.requiresExtraPayment
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                } disabled:bg-slate-400`}
              >
                {submitting
                  ? 'Processing...'
                  : summary.requiresExtraPayment
                  ? `Pay ৳${summary.overtimeFee} & Check Out`
                  : 'Confirm Check-Out'}
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
