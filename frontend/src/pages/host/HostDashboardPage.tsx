import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { hostApi } from '../../api/host';
import { bookingsApi, VerifyCheckInResponse } from '../../api/bookings';
import { HostDashboardStats } from '../../types/api';
import { useToast } from '../../context/ToastContext';
import {
  TrendingUp,
  Star,
  PlusCircle,
  ArrowRight,
  ShieldCheck,
  Building,
  QrCode,
  CheckCircle2,
  Car,
  Phone,
  AlertTriangle,
  BadgeCheck,
  LogOut as CheckOutIcon
} from 'lucide-react';

export const HostDashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState<HostDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [pinInput, setPinInput] = useState('');
  const [targetBookingId, setTargetBookingId] = useState<string | undefined>(undefined);
  const [verifying, setVerifying] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState<VerifyCheckInResponse | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const pinInputRef = useRef<HTMLInputElement>(null);

  const loadDashboard = () => {
    hostApi
      .getDashboard()
      .then((data) => setStats(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;

    setVerifying(true);
    setVerifyError(null);
    setVerifiedResult(null);

    try {
      const result = await bookingsApi.verifyCheckIn(pinInput.trim(), targetBookingId);
      setVerifiedResult(result);
      setPinInput('');
      setTargetBookingId(undefined);
      showToast(result.message, 'success');
      loadDashboard();
    } catch (err: any) {
      const msg = err?.message || 'Verification failed — PIN/QR did not match any reservation';
      setVerifyError(msg);
      showToast(msg, 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    setCompletingId(bookingId);
    try {
      const completed = await bookingsApi.complete(bookingId);
      const otFee = completed.overtimeFee || 0;
      showToast(
        otFee > 0
          ? `Driver checked out! Overtime charge of ৳${otFee} recorded.`
          : 'Driver checked out and booking marked COMPLETED.',
        'success'
      );
      if (verifiedResult?.booking.bookingId === bookingId) {
        setVerifiedResult(null);
      }
      loadDashboard();
    } catch (err: any) {
      showToast(err?.message || 'Failed to complete booking', 'error');
    } finally {
      setCompletingId(null);
    }
  };

  const focusVerifyForBooking = (bookingId: string) => {
    setTargetBookingId(bookingId);
    setVerifyError(null);
    setVerifiedResult(null);
    pinInputRef.current?.focus();
    pinInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (loading || !stats) {
    return (
      <DashboardLayout type="host" title="Host Dashboard">
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 bg-white rounded-3xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      type="host"
      title="Host Revenue & Space Hub"
      subtitle="Verify arriving drivers by Gate PIN or QR code, monitor active check-ins and overtime alerts, and track BDT payouts."
      action={
        <Link
          to="/host/create"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>List Another Space</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Pending Earnings
            </span>
            <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">
              ৳{(stats.pendingEarnings || 0).toLocaleString('en-BD')}
            </p>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Total lifetime: ৳{(stats.totalEarnings || 0).toLocaleString('en-BD')}
            </span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Listings
            </span>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {stats.activeListings || 0} / {stats.totalListings || 0}
            </p>
            <Link
              to="/host/listings"
              className="text-[11px] text-blue-600 font-semibold mt-0.5 block hover:underline"
            >
              Manage spaces &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Upcoming Bookings
            </span>
            <p className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">
              {stats.upcomingBookings || 0}
            </p>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {stats.activeBookings || 0} guest currently parked
            </span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Total Bookings &amp; Rating
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl sm:text-3xl font-black text-slate-900">
                {stats.totalBookings || 0}
              </p>
              <div className="flex items-center text-xs font-bold text-amber-500">
                <Star className="w-3.5 h-3.5 fill-current mr-0.5" />
                <span>{stats.averageRating || 0}</span>
              </div>
            </div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {stats.completedBookings} completed visits
            </span>
          </div>
        </div>

        {/* Gate PIN / QR Verification Box */}
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-6 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-blue-500/20 border border-blue-400/30 rounded-2xl shrink-0">
                <QrCode className="w-6 h-6 text-blue-300" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Verify Driver Gate PIN / QR Code
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Ask the arriving driver for their Access Pass PIN (e.g.{' '}
                  <span className="font-mono text-amber-300">6C8960A8</span>) or scan their QR code to confirm the reservation and check them in.
                </p>
              </div>
            </div>
            {targetBookingId && (
              <button
                type="button"
                onClick={() => setTargetBookingId(undefined)}
                className="text-[11px] font-semibold text-blue-300 hover:text-white underline self-start md:self-center"
              >
                Verifying {targetBookingId} (Clear)
              </button>
            )}
          </div>

          <form onSubmit={handleVerifyPin} className="flex flex-col sm:flex-row gap-3">
            <input
              ref={pinInputRef}
              type="text"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Driver Gate PIN (e.g. 6C8960A8) or paste QR payload..."
              className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              type="submit"
              disabled={verifying || !pinInput.trim()}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider shadow-md transition flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{verifying ? 'Verifying...' : 'Verify & Check In'}</span>
            </button>
          </form>

          {verifyError && (
            <div className="mt-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold">
              {verifyError}
            </div>
          )}

          {verifiedResult && (
            <div className="mt-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{verifiedResult.message}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-400/20 text-emerald-200 uppercase">
                  {verifiedResult.booking.paymentStatus} • ৳{verifiedResult.booking.totalAmount}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Driver</span>
                  <p className="font-bold text-white">
                    {verifiedResult.booking.driverName || 'Registered Driver'}
                  </p>
                  {verifiedResult.booking.driverIdDocumentMasked && (
                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-200 text-[10px] font-bold">
                      <BadgeCheck className="w-3 h-3" />
                      {verifiedResult.booking.driverIdDocumentMasked}
                    </span>
                  )}
                  {verifiedResult.booking.driverPhone && (
                    <p className="text-slate-300 text-[11px] mt-0.5">
                      {verifiedResult.booking.driverPhone}
                    </p>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Vehicle</span>
                  <p className="font-mono font-bold text-amber-300">
                    {verifiedResult.booking.vehicleNumber || verifiedResult.booking.vehicleId}
                  </p>
                  {verifiedResult.booking.vehicleModel && (
                    <p className="text-slate-300 text-[11px]">{verifiedResult.booking.vehicleModel}</p>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">
                    Parking Space
                  </span>
                  <p className="font-bold text-white truncate">
                    {verifiedResult.booking.listingTitle || verifiedResult.booking.listingId}
                  </p>
                  <p className="text-slate-300 text-[11px]">
                    {verifiedResult.booking.startTime.substring(11, 16)} –{' '}
                    {verifiedResult.booking.endTime.substring(11, 16)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recent Bookings Table with Real Driver Names, Verified IDs & Overtime Alerts */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-base">Guest Reservations &amp; Check-Ins</h3>
            <Link
              to="/host/earnings"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View full financial breakdown</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.recentBookings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No driver reservations yet. Once drivers book your Dhaka spaces, their details will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Driver &amp; Vehicle</th>
                    <th className="pb-3 font-semibold">Parking Space</th>
                    <th className="pb-3 font-semibold">Time Window</th>
                    <th className="pb-3 font-semibold">Your Payout</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Gate Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentBookings.map((b: any) => {
                    const isActiveOvertime = b.bookingStatus === 'ACTIVE' && Boolean(b.isOvertime);
                    const otFee = b.overtimeFee || 0;

                    return (
                      <tr
                        key={b.bookingId}
                        className={`transition ${
                          isActiveOvertime ? 'bg-rose-50/60 hover:bg-rose-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3.5 pr-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="font-bold text-slate-900">
                              {b.driverName || 'Registered Driver'}
                            </p>
                            {b.driverIdDocumentMasked && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                <BadgeCheck className="w-3 h-3" />
                                {b.driverIdDocumentMasked}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                            {b.vehicleNumber && (
                              <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700">
                                <Car className="w-3 h-3 text-blue-600" />
                                {b.vehicleNumber}
                              </span>
                            )}
                            {b.driverPhone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3 text-slate-400" />
                                {b.driverPhone}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 pr-3">
                          <p className="font-semibold text-slate-800 max-w-[200px] truncate">
                            {b.listingTitle || b.listingId}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                            {b.listingArea || 'Dhaka'}
                          </p>
                        </td>
                        <td className="py-3.5 pr-3 text-slate-600 whitespace-nowrap">
                          <p className="font-semibold text-slate-800">
                            {new Date(b.startTime).toLocaleDateString('en-BD', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {b.startTime.substring(11, 16)} – {b.endTime.substring(11, 16)}
                          </p>
                        </td>
                        <td className="py-3.5 pr-3 font-black text-emerald-600 whitespace-nowrap">
                          ৳
                          {Math.round(
                            b.hostEarnings !== undefined
                              ? b.hostEarnings
                              : Math.max(0, b.baseAmount - b.platformFee)
                          )}
                          {(b.overtimeHostEarnings || 0) > 0 && (
                            <span className="block text-[10px] font-bold text-amber-700">
                              +৳{b.overtimeHostEarnings} OT
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pr-3">
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                b.bookingStatus === 'ACTIVE'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : b.bookingStatus === 'CONFIRMED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : b.bookingStatus === 'COMPLETED'
                                  ? 'bg-slate-100 text-slate-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {b.bookingStatus}
                            </span>
                            {isActiveOvertime && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700 animate-pulse">
                                <AlertTriangle className="w-3 h-3" />
                                +{b.overtimeMinutes}m{otFee > 0 ? ` • +৳${otFee}` : ''}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          {b.bookingStatus === 'CONFIRMED' && (
                            <button
                              type="button"
                              onClick={() => focusVerifyForBooking(b.bookingId)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold transition"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Verify PIN</span>
                            </button>
                          )}
                          {b.bookingStatus === 'ACTIVE' && (
                            <button
                              type="button"
                              disabled={completingId === b.bookingId}
                              onClick={() => handleCompleteBooking(b.bookingId)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-white text-[11px] font-bold transition disabled:bg-slate-300 ${
                                isActiveOvertime
                                  ? 'bg-rose-600 hover:bg-rose-700'
                                  : 'bg-emerald-600 hover:bg-emerald-700'
                              }`}
                            >
                              <CheckOutIcon className="w-3.5 h-3.5" />
                              <span>
                                {completingId === b.bookingId
                                  ? 'Saving...'
                                  : otFee > 0
                                  ? `Check Out (+৳${otFee})`
                                  : 'Check Out'}
                              </span>
                            </button>
                          )}
                          {(b.bookingStatus === 'COMPLETED' || b.bookingStatus === 'CANCELLED') && (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Host Quick Actions Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/host/listings"
            className="p-5 bg-white rounded-3xl border border-slate-200/80 hover:border-blue-300 shadow-xs transition block group"
          >
            <Building className="w-6 h-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-bold text-slate-900 text-sm">Manage Listed Spaces</h4>
            <p className="text-xs text-slate-500 mt-1">
              Toggle availability, update pricing, or edit operating hours.
            </p>
          </Link>

          <Link
            to="/host/earnings"
            className="p-5 bg-white rounded-3xl border border-slate-200/80 hover:border-blue-300 shadow-xs transition block group"
          >
            <TrendingUp className="w-6 h-6 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-bold text-slate-900 text-sm">Payouts &amp; Tax Invoices</h4>
            <p className="text-xs text-slate-500 mt-1">
              Review bKash, Nagad, and bank transfer receipts or request withdrawal.
            </p>
          </Link>

          <Link
            to="/driver/messages"
            className="p-5 bg-white rounded-3xl border border-slate-200/80 hover:border-blue-300 shadow-xs transition block group"
          >
            <ShieldCheck className="w-6 h-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
            <h4 className="font-bold text-slate-900 text-sm">Guest Support &amp; Claims</h4>
            <p className="text-xs text-slate-500 mt-1">
              Direct communication with guests and 24/7 ParkKaro assistance.
            </p>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};