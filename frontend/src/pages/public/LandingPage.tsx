import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SearchBar } from '../../components/search/SearchBar';
import { ParkingCard } from '../../components/parking/ParkingCard';
import { parkingApi } from '../../api/parking';
import { ParkingListing } from '../../types/parking';
import {
  ShieldCheck,
  QrCode,
  ArrowRight,
  CheckCircle2,
  Building2,
  Clock,
  Wallet
} from 'lucide-react';

const DHAKA_HUBS = [
  {
    name: 'Gulshan',
    tag: 'Diplomatic & Corporate',
    spots: 18,
    avgPrice: 80,
    image: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Banani',
    tag: 'Road 11 & Cafes',
    spots: 14,
    avgPrice: 90,
    image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Dhanmondi',
    tag: 'Satmasjid Rd & Lake',
    spots: 22,
    avgPrice: 60,
    image: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Bashundhara R/A',
    tag: 'NSU & Jamuna Future Park',
    spots: 16,
    avgPrice: 70,
    image: 'https://images.unsplash.com/photo-1621929747188-0b4dc28498d2?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Uttara',
    tag: 'MRT-6 & Airport Hub',
    spots: 26,
    avgPrice: 60,
    image: 'https://images.unsplash.com/photo-1567449303078-57ad995bd17a?auto=format&fit=crop&w=700&q=80'
  },
  {
    name: 'Motijheel',
    tag: 'Banking CBD & Metro',
    spots: 20,
    avgPrice: 70,
    image: 'https://images.unsplash.com/photo-1545179605-1296651e9d43?auto=format&fit=crop&w=700&q=80'
  }
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [featuredListings, setFeaturedListings] = useState<ParkingListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    parkingApi
      .search({ limit: 4 })
      .then((res) => {
        setFeaturedListings(res.items.slice(0, 4));
      })
      .catch((err) => {
        console.error('Failed to load featured listings:', err);
        setFeaturedListings([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Hero Section with Subtle Skyline Backdrop */}
      <section className="relative pt-12 pb-16 lg:pt-16 lg:pb-20 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/70">
        {/* Soft City Skyline & Flyover Backdrop */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1800&q=80"
            alt=""
            className="w-full h-full object-cover object-bottom opacity-[0.12] grayscale-[30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-white/80 to-white/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Trust Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-700 text-xs font-bold border border-slate-200/90 mb-6 shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Bangladesh&apos;s First Peer-to-Peer Parking Network</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight max-w-4xl mx-auto leading-[1.12]">
            <span className="bg-gradient-to-r from-blue-700 to-blue-600 bg-clip-text text-transparent">
              Never circle
            </span>{' '}
            for parking
            <br className="hidden sm:block" /> in Dhaka{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              again.
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Reserve secure, verified driveways, basement bays, and EV charging slots in advance.
            Cashless bKash, Nagad, &amp; card payments with instant QR pass verification.
          </p>

          {/* Search Widget */}
          <div className="mt-8 lg:mt-10">
            <SearchBar />
          </div>

          {/* Stats Card Strip */}
          <div className="mt-10 max-w-5xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x divide-slate-200/70 text-left">
            <div className="flex items-center gap-3.5 lg:px-4 first:lg:pl-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 leading-tight">25+ Hubs</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Covering Dhaka neighborhoods
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 lg:px-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 leading-tight">99.8%</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Booking reliability &amp; 24/7 security
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 lg:px-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 leading-tight">৳70/hr</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Average hourly rate
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 lg:px-4 last:lg:pr-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-lg font-black text-slate-900 leading-tight">৳25k/mo</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Average host monthly earnings
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Dhaka Hubs */}
      <section className="py-16 lg:py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-blue-600 uppercase tracking-widest">
                Neighborhood Discovery
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                Popular Dhaka Parking Hubs
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Explore high-demand zones with verified 24/7 driveways, basements, and EV bays.
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 text-xs font-bold transition shrink-0 self-start sm:self-auto"
            >
              <span>Browse all Dhaka locations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {DHAKA_HUBS.map((hub) => (
              <div
                key={hub.name}
                onClick={() => navigate(`/search?area=${encodeURIComponent(hub.name)}`)}
                className="group relative rounded-2xl overflow-hidden cursor-pointer aspect-[16/10] bg-slate-900 shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-200/80"
              >
                <img
                  src={hub.image}
                  alt={hub.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/10" />

                {/* Top Price & Spot Pill */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white uppercase tracking-wider">
                    {hub.spots} verified spots
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-extrabold shadow-xs">
                    from ৳{hub.avgPrice}/hr
                  </span>
                </div>

                {/* Bottom Hub Title & Arrow */}
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-blue-300 block truncate">
                      {hub.tag}
                    </span>
                    <h3 className="text-lg font-black tracking-tight truncate mt-0.5">
                      {hub.name}
                    </h3>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:border-blue-500 transition">
                    <ArrowRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Verified Spaces */}
      <section className="py-16 lg:py-20 bg-slate-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-extrabold text-blue-600 uppercase tracking-widest">
                Top Rated Spots
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                Featured Verified Spaces
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Handpicked bays with instant QR entry, CCTV monitoring, and 24-hour booking support.
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 hover:border-blue-200 text-xs font-bold transition shrink-0 self-start sm:self-auto shadow-2xs"
            >
              <span>See all available spots</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs animate-pulse"
                >
                  <div className="aspect-[16/10] bg-slate-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-slate-200 rounded-md w-3/4" />
                    <div className="h-3 bg-slate-100 rounded-md w-1/2" />
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="h-5 bg-slate-200 rounded-md w-16" />
                      <div className="h-7 bg-slate-100 rounded-lg w-20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : featuredListings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center shadow-xs">
              <p className="text-sm font-bold text-slate-900">
                No featured spaces loaded right now
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Browse the live Dhaka map to view all active parking bays.
              </p>
              <Link
                to="/search"
                className="inline-flex items-center gap-1.5 mt-4 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
              >
                <span>Open Parking Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredListings.map((listing) => (
                <ParkingCard key={listing.listingId} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why ParkKaro & How It Works */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-extrabold uppercase tracking-widest border border-blue-100">
              Verified Parking Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-3">
              Why Drivers Choose ParkKaro
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Built from the ground up to solve daily urban parking congestion across Dhaka.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="group bg-white rounded-3xl p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-blue-200 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-black text-slate-300 tracking-widest">01</span>
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg mb-2">
                  Zero Double-Booking
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Atomic slot locks guarantee your exact bay is reserved the moment you confirm—no
                  overbooking, no waiting, and no gate disputes upon arrival.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <span className="text-[11px] font-bold text-blue-600">
                  Real-time 24-hour slot locking
                </span>
              </div>
            </div>

            <div className="group bg-white rounded-3xl p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-emerald-200 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-black text-slate-300 tracking-widest">02</span>
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg mb-2">
                  Instant QR Entry
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Skip paper tokens and cash hassle. Flash your ParkKaro QR pass to the building
                  security guard or caretaker for seamless 24/7 entry and exit.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <span className="text-[11px] font-bold text-emerald-600">
                  Cashless bKash, Nagad &amp; Card checkout
                </span>
              </div>
            </div>

            <div className="group bg-white rounded-3xl p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Clock className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-black text-slate-300 tracking-widest">03</span>
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg mb-2">
                  Flexible Hourly &amp; Full-Day Passes
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Book by the hour for quick meetings or lock in discounted 24-hour full-day
                  rates with direct in-app host messaging for gate directions.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <span className="text-[11px] font-bold text-indigo-600">
                  24/7 access across Dhaka hubs
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Host Banner CTA */}
      <section className="py-16 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-15 pointer-events-none hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-xl">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              Monetize Unused Space
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1 tracking-tight">
              Have an empty garage or commercial bay?
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Earn ৳15,000 – ৳35,000/month by hosting your parking space to verified Dhaka drivers.
              Set your own schedule, receive bKash/Nagad or bank payouts, and get ৳15,000 property protection.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                to="/become-host"
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm text-center shadow-lg shadow-blue-500/30 transition flex items-center justify-center gap-2"
              >
                <span>Calculate My Earnings</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/search"
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm text-center transition"
              >
                Learn How It Works
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero listing fees</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Weekly bKash / Nagad / Bank payout</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Verified drivers only</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};