import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { driverApi } from '../../api/driver';
import { bookingsApi } from '../../api/bookings';
import { DriverDashboardStats } from '../../types/api';
import { Booking, OvertimeSummary } from '../../types/booking';
import { QRDisplay } from '../../components/booking/QRDisplay';
import { DriverCheckOutModal } from '../../components/booking/DriverCheckOutModal';
import {
  Car,
  Clock,
  MapPin,
  Calendar,
  CalendarCheck,
  Heart,
  QrCode,
  Navigation,
  X,
  LogOut,
  AlertTriangle,
  Plus,
  ArrowRight
} from 'lucide-react';

const FALLBACK_PHOTOS = [
  'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=300&q=80'
];

export const DriverDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DriverDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedQRBooking, setSelectedQRBooking] = useState<any | null>(null);
  const [checkOutBooking, setCheckOutBooking] = useState<Booking | null>(null);
  const [activeOvertime, setActiveOvertime] = useState<OvertimeSummary | null>(null);

  const loadDashboard = useCallback(() => {
    driverApi
      .getDashboard()
      .then((data) => {
        setStats(data);
        if (data?.activeBooking?.bookingId) {
          bookingsApi
            .getOvertime(data.activeBooking.bookingId)
            .then((ot) => setActiveOvertime(ot))
            .catch(() => setActiveOvertime(null));
        } else {
          setActiveOvertime(null);
        }
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading || !stats) {
    return (
      <DashboardLayout type="driver" title="Driver Hub & Bookings">
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 h-56 bg-white rounded-3xl border border-slate-200/80" />
            <div className="xl:col-span-5 grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-26 bg-white rounded-2xl border border-slate-200/80" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-5 h-64 bg-white rounded-3xl border border-slate-200/80" />
            <div className="xl:col-span-7 h-64 bg-white rounded-3xl border border-slate-200/80" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const active = stats.activeBooking as Booking | null | undefined;
  const isOvertime = Boolean(activeOvertime?.isOvertime || active?.isOvertime);
  const overtimeMinutes = activeOvertime?.overtimeMinutes ?? active?.overtimeMinutes ?? 0;
  const overtimeFee = activeOvertime?.overtimeFee ?? active?.overtimeFee ?? 0;
  const upcomingList = stats.upcomingBookings || [];
  const pastList = stats.pastBookings || stats.recentBookings || [];

  return (
    <DashboardLayout
      type="driver"
      title="Driver Hub & Bookings"
      subtitle="Manage your active reservations, check out on time, and view vehicle access passes."
      action={
        <Link
          to="/search"
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Find Parking Now</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Top Asymmetric Bento Row: Status Hero (Left) + 2x2 KPI Cluster (Right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          {/* Active / Idle Session Hero Card */}
          <div className="xl:col-span-7 flex">
            {active ? (
              <div
                className={`relative w-full overflow-hidden text-white rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col justify-between ${
                  isOvertime
                    ? 'bg-gradient-to-br from-rose-950 via-red-900 to-amber-900'
                    : 'bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800'
                }`}
              >
                {/* Subtle Grid Watermark */}
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
                    backgroundSize: '36px 36px'
                  }}
                />

                <div className="relative z-10">
                  {isOvertime ? (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/30 border border-rose-300/40 text-rose-100 text-[11px] font-bold mb-3">
                      <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                      <span>
                        OVERTIME (+{overtimeMinutes} MIN)
                        {overtimeFee > 0 ? ` • EXTRA FEE: ৳${overtimeFee}` : ' • GRACE PERIOD'}
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-[11px] font-bold mb-3">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>PARKING SESSION ACTIVE</span>
                    </div>
                  )}

                  <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                    {active.listingTitle}
                  </h2>
                  <p className="text-xs text-blue-100/80 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{active.listingAddress}</span>
                  </p>

                  {isOvertime && (
                    <p className="text-xs text-amber-200 font-semibold mt-2.5 leading-relaxed">
                      {overtimeFee > 0
                        ? `Exceeded 15-min grace period. Extra time is billed in 30-min blocks at 1.5× hourly rate. Please settle ৳${overtimeFee} and check out now.`
                        : 'Scheduled slot ended. Check out within the 15-min free grace period to avoid 1.5× overtime billing.'}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-white/90 mt-4">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-blue-300" />
                      <span>Until {active.endTime.substring(11, 16)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-blue-200/70 font-mono">PIN:</span>
                      <span className="font-mono font-black text-amber-300">
                        {active.qrVerificationCode}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap gap-2.5 mt-6 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setCheckOutBooking(active)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-lg transition inline-flex items-center gap-1.5 cursor-pointer ${
                      overtimeFee > 0
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-white'
                    }`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>
                      {overtimeFee > 0 ? `Pay ৳${overtimeFee} & Check Out` : 'Check Out Now'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedQRBooking(active)}
                    className="px-4 py-2.5 bg-white text-slate-900 hover:bg-blue-50 rounded-xl font-bold text-xs shadow-lg transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-blue-600" />
                    <span>Display QR Pass</span>
                  </button>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${
                      typeof active.latitude === 'number' && typeof active.longitude === 'number'
                        ? `${active.latitude},${active.longitude}`
                        : encodeURIComponent(`${active.listingAddress || 'Dhaka'}, Bangladesh`)
                    }`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl font-bold text-xs transition inline-flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Navigate</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white rounded-3xl p-6 sm:p-7 shadow-xl shadow-blue-950/15 flex flex-col justify-between min-h-[210px]">
                {/* Subtle Dhaka Grid Watermark */}
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                    backgroundSize: '34px 34px'
                  }}
                />
                <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="max-w-md">
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                      No Active Parking Session
                    </h2>
                    <p className="text-xs sm:text-sm text-blue-100/85 mt-1.5 leading-relaxed">
                      Headed somewhere in Dhaka? Reserve your bay before departure to beat traffic
                      and unlock instant QR gate entry.
                    </p>
                  </div>
                  <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 items-center justify-center shrink-0">
                    <QrCode className="w-6 h-6 text-blue-100" />
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-3 mt-6 pt-4 border-t border-white/10">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-100/90">
                    <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                      <QrCode className="w-4 h-4 text-white" />
                    </div>
                    <span>Instant QR pass ready on booking</span>
                  </div>

                  <Link
                    to="/search"
                    className="px-5 py-2.5 bg-white text-slate-900 hover:bg-blue-50 rounded-xl text-xs font-extrabold transition shadow-md shrink-0"
                  >
                    Search Spots
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* 2x2 KPI Stat Bento Cluster */}
          <div className="xl:col-span-5 grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 leading-none">
                  {upcomingList.length}
                </p>
                <span className="text-xs font-bold text-slate-500 mt-1.5 block">Upcoming</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 leading-none">
                  {stats.completedBookings ?? pastList.length}
                </p>
                <span className="text-xs font-bold text-slate-500 mt-1.5 block">
                  Completed Trips
                </span>
              </div>
            </div>

            <Link
              to="/driver/favorites"
              className="group bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 hover:border-blue-300 shadow-2xs transition flex flex-col justify-between"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <Heart className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 leading-none">
                  {stats.favoriteCount ?? 0}
                </p>
                <span className="text-xs font-bold text-slate-500 group-hover:text-blue-600 mt-1.5 inline-flex items-center gap-1 transition">
                  Saved Spots <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>

            <Link
              to="/driver/vehicles"
              className="group bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 hover:border-blue-300 shadow-2xs transition flex flex-col justify-between"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <Car className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 leading-none">
                  {stats.vehicleCount ?? 0}
                </p>
                <span className="text-xs font-bold text-slate-500 group-hover:text-blue-600 mt-1.5 inline-flex items-center gap-1 transition">
                  Vehicles <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Lower 2-Column Split: Upcoming Reservations (Left) + Past Bookings (Right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Upcoming Reservations */}
          <div className="xl:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-slate-900 text-base">Upcoming Reservations</h3>
              <Link
                to="/driver/bookings"
                className="text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                View all &rarr;
              </Link>
            </div>

            {upcomingList.length === 0 ? (
              <div className="py-10 px-6 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center mb-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-xs font-semibold text-slate-700">No upcoming reservations</p>
                <p className="text-[11px] text-slate-500 mt-1 max-w-[220px] mx-auto">
                  Reserve a verified bay ahead of your next Dhaka trip for guaranteed entry.
                </p>
                <Link
                  to="/search"
                  className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-slate-800 hover:text-blue-600 border border-slate-200 text-xs font-bold shadow-2xs transition"
                >
                  <span>Browse Dhaka Spots</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingList.map((b: any) => (
                  <div
                    key={b.bookingId}
                    className="p-4 rounded-2xl border border-slate-200/80 hover:border-blue-200 bg-slate-50/50 transition space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 mb-1">
                          {b.bookingStatus}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 truncate">
                          {b.listingTitle || 'Dhaka Parking Slot'}
                        </h4>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {b.listingAddress || 'Dhaka, Bangladesh'}
                        </p>
                      </div>
                      <span className="text-xs font-black text-emerald-600 shrink-0">
                        ৳{b.totalAmount ?? b.amount ?? 0}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          {new Date(b.startTime).toLocaleDateString('en-BD', {
                            month: 'short',
                            day: 'numeric'
                          })}{' '}
                          • {b.startTime.substring(11, 16)}–{b.endTime.substring(11, 16)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedQRBooking(b)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 cursor-pointer"
                      >
                        <QrCode className="w-3 h-3" />
                        <span>QR Pass</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Bookings */}
          <div className="xl:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-slate-900 text-base">Past Bookings</h3>
              <span className="text-[11px] font-semibold text-slate-400">
                {pastList.length} {pastList.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {pastList.length === 0 ? (
              <div className="py-10 px-6 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                No completed trips recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pastList.map((b: any, idx: number) => {
                  const status = (b.bookingStatus || 'COMPLETED').toUpperCase();
                  const isCompleted = status === 'COMPLETED';
                  const thumb = b.listingPhoto || FALLBACK_PHOTOS[idx % FALLBACK_PHOTOS.length];

                  return (
                    <div
                      key={b.bookingId}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={thumb}
                          alt={b.listingTitle || 'Parking Spot'}
                          className="w-14 h-12 rounded-xl object-cover bg-slate-100 border border-slate-200/80 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {b.listingTitle || 'Parking Spot'}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {new Date(b.startTime).toLocaleDateString('en-BD', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}{' '}
                            •{' '}
                            <span className="font-bold text-slate-700">
                              ৳{b.totalAmount ?? b.amount ?? 0}
                            </span>
                            {(b.overtimeFee || 0) > 0 && (
                              <span className="text-amber-700 font-semibold">
                                {' '}
                                (incl. ৳{b.overtimeFee} overtime)
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wide ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                              : 'bg-blue-50 text-blue-700 border border-blue-200/80'
                          }`}
                        >
                          {status}
                        </span>
                        <Link
                          to={`/parking/${b.listingId}`}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition"
                        >
                          Rebook
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Driver Self Check-Out Modal */}
      {checkOutBooking && (
        <DriverCheckOutModal
          booking={checkOutBooking}
          onClose={() => setCheckOutBooking(null)}
          onCheckedOut={loadDashboard}
        />
      )}

      {/* QR Code Pass Modal */}
      {selectedQRBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-sm animate-in zoom-in-95">
            <button
              type="button"
              onClick={() => setSelectedQRBooking(null)}
              className="absolute -top-3 -right-3 z-10 p-2 bg-white rounded-full shadow-lg text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <QRDisplay
              bookingId={selectedQRBooking.bookingId}
              verificationCode={selectedQRBooking.qrVerificationCode}
              listingTitle={selectedQRBooking.listingTitle}
              listingAddress={selectedQRBooking.listingAddress}
              latitude={selectedQRBooking.latitude}
              longitude={selectedQRBooking.longitude}
              startTime={selectedQRBooking.startTime}
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};