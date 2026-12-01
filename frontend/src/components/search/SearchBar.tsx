import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Clock, Car, ChevronDown } from 'lucide-react';
import { VehicleType } from '../../types/parking';

interface SearchBarProps {
  initialArea?: string;
  initialDate?: string;
  initialVehicleType?: VehicleType | '';
  compact?: boolean;
  onSearch?: (filters: { area: string; date: string; vehicleType: string }) => void;
}

const POPULAR_AREAS = [
  'Gulshan',
  'Banani',
  'Dhanmondi',
  'Uttara',
  'Bashundhara R/A',
  'Motijheel',
  'Mirpur',
  'Mohakhali',
  'Karwan Bazar'
];

export const SearchBar: React.FC<SearchBarProps> = ({
  initialArea = '',
  initialDate = new Date().toISOString().split('T')[0],
  initialVehicleType = '',
  compact = false,
  onSearch
}) => {
  const navigate = useNavigate();
  const [area, setArea] = useState(initialArea);
  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('14:00');
  const [isFullDay, setIsFullDay] = useState(false);
  const [vehicleType, setVehicleType] = useState<VehicleType | ''>(initialVehicleType);
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);

  const areaWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (areaWrapperRef.current && !areaWrapperRef.current.contains(event.target as Node)) {
        setShowAreaDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (onSearch) {
      onSearch({ area, date, vehicleType });
    } else {
      const params = new URLSearchParams();
      if (area) params.append('area', area);
      if (date) params.append('date', date);
      params.append('startTime', isFullDay ? '00:00' : startTime);
      params.append('endTime', isFullDay ? '24:00' : endTime);
      if (isFullDay) params.append('fullDay', '1');
      if (vehicleType) params.append('vehicleType', vehicleType);

      navigate(`/search?${params.toString()}`);
    }
  };

  if (compact) {
    return (
      <form
        onSubmit={handleSearch}
        className="flex items-center gap-2 bg-white rounded-full p-1.5 shadow-md border border-slate-200 w-full max-w-2xl"
      >
        <div className="relative flex-1 flex items-center pl-3">
          <MapPin className="w-4 h-4 text-blue-600 shrink-0 mr-2" />
          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            onFocus={() => setShowAreaDropdown(true)}
            placeholder="Area in Dhaka..."
            className="w-full text-sm font-medium bg-transparent focus:outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        <div className="hidden sm:flex items-center px-2">
          <Calendar className="w-4 h-4 text-slate-400 mr-1.5" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-xs text-slate-600 bg-transparent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm shrink-0 cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Main White Search Console Card */}
      <form
        onSubmit={handleSearch}
        className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 sm:p-5 shadow-xl shadow-slate-900/5 border border-slate-200/90 flex flex-col lg:flex-row lg:items-end gap-3.5 text-left"
      >
        {/* Where in Dhaka */}
        <div ref={areaWrapperRef} className="relative flex-1 min-w-0">
          <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Where in Dhaka</span>
          </label>
          <div className="relative flex items-center bg-white border border-slate-200 hover:border-blue-400 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-xl px-3 py-2.5 transition">
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              onFocus={() => setShowAreaDropdown(true)}
              placeholder="e.g. Gulshan, Banani, Dhanmondi, Uttara"
              className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:font-normal pr-5"
            />
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 pointer-events-none" />
          </div>

          {showAreaDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 py-1 block">
                Popular Dhaka Hubs
              </span>
              <div className="grid grid-cols-1 gap-1 max-h-56 overflow-y-auto">
                {POPULAR_AREAS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => {
                      setArea(loc);
                      setShowAreaDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition flex items-center justify-between cursor-pointer"
                  >
                    <span>{loc}</span>
                    <span className="text-[10px] text-slate-400">Dhaka</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Date */}
        <div className="w-full lg:w-40 shrink-0">
          <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Date</span>
          </label>
          <div className="bg-white border border-slate-200 hover:border-blue-400 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-xl px-3 py-2.5 transition">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Time Slot + Full Day (24h) Toggle */}
        <div className="w-full lg:w-56 shrink-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Time Slot</span>
            </label>
            <button
              type="button"
              onClick={() => setIsFullDay((prev) => !prev)}
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${
                isFullDay
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600'
              }`}
            >
              Full Day (24h)
            </button>
          </div>

          <div
            className={`flex items-center justify-between gap-1 border rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              isFullDay
                ? 'bg-blue-50/70 border-blue-300 text-blue-700'
                : 'bg-white border-slate-200 hover:border-blue-400 text-slate-900'
            }`}
          >
            {isFullDay ? (
              <span className="w-full text-center font-bold">00:00 → 24:00 (24h)</span>
            ) : (
              <>
                <select
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="00:00">12:00 AM</option>
                  <option value="06:00">06:00 AM</option>
                  <option value="08:00">08:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                  <option value="18:00">06:00 PM</option>
                  <option value="20:00">08:00 PM</option>
                </select>
                <span className="text-slate-400 font-normal">→</span>
                <select
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="12:00">12:00 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                  <option value="18:00">06:00 PM</option>
                  <option value="20:00">08:00 PM</option>
                  <option value="22:00">10:00 PM</option>
                  <option value="24:00">12:00 AM</option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* Vehicle */}
        <div className="w-full lg:w-52 shrink-0">
          <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Vehicle</span>
          </label>
          <div className="relative bg-white border border-slate-200 hover:border-blue-400 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-xl px-3 py-2.5 transition">
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value as VehicleType | '')}
              className="w-full text-xs font-semibold text-slate-900 bg-transparent focus:outline-none appearance-none cursor-pointer pr-5"
            >
              <option value="">Any Vehicle (Car, SUV, Bike, EV)</option>
              <option value="CAR">Car / Sedan</option>
              <option value="SUV">SUV / MUV</option>
              <option value="EV">EV Electric</option>
              <option value="BIKE">Motorcycle</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Search Parking Button */}
        <button
          type="submit"
          className="w-full lg:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 transition-all hover:shadow-blue-500/40 shrink-0 cursor-pointer h-[38px]"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search Parking</span>
        </button>
      </form>

      {/* Popular Areas Pill Bar Below Search Card */}
      <div className="mt-4 flex items-center justify-center flex-wrap gap-2 text-xs">
        <span className="text-slate-500 font-semibold">Popular Areas:</span>
        {POPULAR_AREAS.slice(0, 7).map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => {
              setArea(loc);
              if (onSearch) onSearch({ area: loc, date, vehicleType });
              else navigate(`/search?area=${encodeURIComponent(loc)}`);
            }}
            className="px-3 py-1 rounded-full bg-white/95 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 text-slate-700 border border-slate-200/90 font-semibold transition shadow-2xs cursor-pointer"
          >
            {loc}
          </button>
        ))}
      </div>
    </div>
  );
};