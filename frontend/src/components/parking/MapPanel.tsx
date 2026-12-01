import React, { useState } from 'react';
import { ParkingListing } from '../../types/parking';
import { Layers, Navigation, ZoomIn, ZoomOut, X, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MapPanelProps {
  listings: ParkingListing[];
  activeListingId?: string | null;
  onSelectListing?: (id: string | null) => void;
  className?: string;
}

export const MapPanel: React.FC<MapPanelProps> = ({
  listings,
  activeListingId,
  onSelectListing,
  className = ''
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedListing, setSelectedListing] = useState<ParkingListing | null>(null);

  // Compute bounding box around Dhaka coordinates
  // Dhaka center ~ 23.8103° N, 90.4125° E
  // Lat range: 23.72 (Motijheel) to 23.89 (Uttara)
  // Lng range: 90.35 (Mohammadpur/Mirpur) to 90.44 (Bashundhara)
  const minLat = 23.72;
  const maxLat = 23.89;
  const minLng = 90.35;
  const maxLng = 90.44;

  const getCoordinatesPercent = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 80 + 10;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 80 + 10;
    return {
      x: Math.min(92, Math.max(8, x)),
      y: Math.min(92, Math.max(8, y))
    };
  };

  const handlePinClick = (listing: ParkingListing) => {
    setSelectedListing(listing);
    onSelectListing?.(listing.listingId);
  };

  return (
    <div
      className={`relative w-full h-full min-h-[420px] bg-[#EEF2F6] rounded-2xl overflow-hidden border border-slate-200/90 shadow-inner select-none ${className}`}
    >
      {/* Light-Mode Vector Map Grid Background */}
      <div
        className="absolute inset-0 transition-transform duration-300"
        style={{
          transform: `scale(${zoomLevel})`,
          backgroundImage: `
            radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.75) 0%, transparent 70%),
            linear-gradient(to right, rgba(148, 163, 184, 0.14) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.14) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 42px 42px, 42px 42px'
        }}
      />

      {/* Light-Mode Dhaka Parks, Waterways, Roads & MRT-6 Arteries */}
      <svg
        viewBox="0 0 500 500"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-300"
        style={{ transform: `scale(${zoomLevel})` }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Muted Sage Green Parks & Green Zones */}
        <path
          d="M 35 120 Q 90 95 130 145 Q 110 190 55 180 Z"
          fill="#D7EAD8"
          opacity="0.8"
        />
        <path
          d="M 320 90 Q 410 75 450 140 Q 430 195 360 175 Z"
          fill="#D7EAD8"
          opacity="0.75"
        />
        <path
          d="M 160 320 Q 225 305 245 360 Q 200 395 150 370 Z"
          fill="#D7EAD8"
          opacity="0.75"
        />
        <path
          d="M 340 310 Q 415 295 445 360 Q 395 405 335 375 Z"
          fill="#D7EAD8"
          opacity="0.7"
        />

        {/* Pale Blue Waterways (Hatirjheel / Gulshan Lake / Turag Edge) */}
        <path
          d="M 275 180 Q 325 215 300 265 Q 250 285 215 255"
          fill="none"
          stroke="#BFDBFE"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 15 240 Q 65 295 45 390 Q 30 445 75 490"
          fill="none"
          stroke="#BFDBFE"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 390 10 Q 430 110 465 210 Q 485 280 460 360"
          fill="none"
          stroke="#BFDBFE"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Crisp White Major Dhaka Arteries */}
        <path
          d="M 60 150 Q 220 50 380 180 T 320 380 Q 150 420 60 150"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Airport Road / Mohakhali / Gulshan Axis */}
        <line
          x1="250"
          y1="20"
          x2="310"
          y2="460"
          stroke="#FFFFFF"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* Progoti Sarani / Bashundhara Axis */}
        <line
          x1="340"
          y1="70"
          x2="365"
          y2="430"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* East-West Connectors */}
        <line
          x1="40"
          y1="210"
          x2="450"
          y2="225"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="70"
          y1="335"
          x2="430"
          y2="345"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* MRT-6 Metro Line (Uttara -> Mirpur -> Farmgate -> Motijheel) */}
        <line
          x1="220"
          y1="50"
          x2="140"
          y2="215"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          opacity="0.65"
        />
        <line
          x1="140"
          y1="215"
          x2="310"
          y2="405"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          opacity="0.65"
        />
      </svg>

      {/* Dhaka Area Labels */}
      <div className="absolute inset-0 pointer-events-none">
        <span className="absolute top-[14%] left-[44%] text-[11px] font-extrabold text-slate-500/90 tracking-widest uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          Uttara
        </span>
        <span className="absolute top-[38%] left-[15%] text-[11px] font-extrabold text-slate-500/90 tracking-widest uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          Mirpur
        </span>
        <span className="absolute top-[36%] left-[65%] text-[11px] font-extrabold text-slate-500/90 tracking-widest uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          Bashundhara R/A
        </span>
        <span className="absolute top-[52%] left-[52%] text-[11px] font-extrabold text-slate-500/90 tracking-widest uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          Gulshan &amp; Banani
        </span>
        <span className="absolute top-[70%] left-[16%] text-[11px] font-extrabold text-slate-500/90 tracking-widest uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          Dhanmondi
        </span>
        <span className="absolute top-[83%] left-[58%] text-[11px] font-extrabold text-slate-500/90 tracking-widest uppercase drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
          Motijheel CBD
        </span>
      </div>

      {/* Floating Interactive Royal Blue Price Pills */}
      {listings.map((listing) => {
        const coords = getCoordinatesPercent(listing.latitude, listing.longitude);
        const isActive =
          activeListingId === listing.listingId || selectedListing?.listingId === listing.listingId;

        return (
          <div
            key={listing.listingId}
            onClick={() => handlePinClick(listing)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handlePinClick(listing);
            }}
            tabIndex={0}
            title={`৳${listing.pricePerHour}/hr • Rating ${listing.rating.toFixed(1)}`}
            aria-label={`Parking spot ${listing.title}, price ৳${listing.pricePerHour} per hour, rating ${listing.rating.toFixed(1)}`}
            style={{
              left: `${coords.x}%`,
              top: `${coords.y}%`,
              transform: `translate(-50%, -100%) scale(${isActive ? 1.15 : 1})`
            }}
            className={`absolute cursor-pointer transition-all duration-200 group ${
              isActive ? 'z-30' : 'z-20 hover:z-30'
            }`}
          >
            {/* Price Pill Pin */}
            <div
              className={`flex items-center gap-0.5 px-2.5 py-1 rounded-full font-bold text-xs shadow-md transition-all ${
                isActive
                  ? 'bg-slate-950 text-white ring-4 ring-blue-600/30 shadow-lg'
                  : 'bg-blue-600 text-white hover:bg-blue-700 border border-blue-500/40 shadow-blue-900/15'
              }`}
            >
              <span>৳{listing.pricePerHour}</span>
              <span className="text-[10px] font-medium opacity-90">/hr</span>
            </div>

            {/* Pin pointer triangle */}
            <div
              className={`w-2 h-2 mx-auto rotate-45 -mt-1 transition-colors ${
                isActive ? 'bg-slate-950' : 'bg-blue-600 group-hover:bg-blue-700'
              }`}
            />
          </div>
        );
      })}

      {/* Selected Listing Popup Card */}
      {selectedListing && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-2xl border border-slate-200/90 z-30 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="flex gap-3">
            <img
              src={
                selectedListing.photos[0] ||
                'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=400&q=80'
              }
              alt={selectedListing.title}
              className="w-20 h-20 rounded-xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold text-blue-600 uppercase">
                  {selectedListing.area}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  className="text-slate-400 hover:text-slate-700 p-0.5 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                {selectedListing.title}
              </h4>
              <div className="flex items-center gap-1.5 mt-1 text-xs">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-slate-800">
                  {selectedListing.rating.toFixed(1)}
                </span>
                <span className="text-slate-500">• ৳{selectedListing.pricePerHour}/hr</span>
              </div>
              <Link
                to={`/parking/${selectedListing.listingId}`}
                className="mt-2 block w-full py-1.5 text-center bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
              >
                View &amp; Book
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Clean White Floating Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
        <div className="flex flex-col bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl overflow-hidden shadow-md text-slate-700">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.15))}
            className="p-2 hover:bg-slate-100 transition cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="h-px bg-slate-200" />
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(0.8, z - 0.15))}
            className="p-2 hover:bg-slate-100 transition cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setZoomLevel(1);
            setSelectedListing(null);
          }}
          className="p-2 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl text-blue-600 hover:bg-slate-100 transition shadow-md cursor-pointer"
          title="Center Dhaka"
        >
          <Navigation className="w-4 h-4" />
        </button>
      </div>

      {/* Clean White Map Legend */}
      <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 px-3 py-1.5 rounded-xl text-slate-800 text-xs flex items-center gap-2 shadow-md">
        <Layers className="w-3.5 h-3.5 text-blue-600" />
        <span className="font-bold">Dhaka Metro Grid</span>
        <span className="text-slate-400 font-medium">({listings.length} spots)</span>
      </div>
    </div>
  );
};