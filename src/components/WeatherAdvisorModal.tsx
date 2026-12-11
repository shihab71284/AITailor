import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  MapPin,
  Navigation,
  Search,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  CloudRain,
  Snowflake,
  CloudSun,
  Leaf,
  Flower2,
  Shirt,
  Scissors,
  Layers,
  Palette,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  BENGAL_SEASONS,
  CITY_PRESETS,
  ClimateProfile,
  CityPreset,
  GeocodedCity,
  SeasonId,
  WeatherOutfitRecommendation,
  createPresetClimate,
  decodeWeatherCode,
  determineSeasonFromClimate,
  fetchWeatherForCoords,
  getWeatherOutfitRecommendation,
  searchCities,
} from '../services/weatherService';

interface WeatherAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentClimate: ClimateProfile;
  selectedFabricColor: string;
  onUpdateClimate: (climate: ClimateProfile) => void;
  onApplyRecommendation: (
    climate: ClimateProfile,
    recommendation: WeatherOutfitRecommendation,
    chosenColorHex: string
  ) => void;
  onAskAiConsultant?: (query: string) => void;
}

const SeasonIcon = ({ season, className = 'w-4 h-4' }: { season: SeasonId; className?: string }) => {
  switch (season) {
    case 'summer':
      return <Sun className={className} />;
    case 'monsoon':
      return <CloudRain className={className} />;
    case 'autumn':
      return <CloudSun className={className} />;
    case 'late-autumn':
      return <Leaf className={className} />;
    case 'winter':
      return <Snowflake className={className} />;
    case 'spring':
      return <Flower2 className={className} />;
    default:
      return <Sun className={className} />;
  }
};

export default function WeatherAdvisorModal({
  isOpen,
  onClose,
  currentClimate,
  selectedFabricColor,
  onUpdateClimate,
  onApplyRecommendation,
  onAskAiConsultant,
}: WeatherAdvisorModalProps) {
  const [draftClimate, setDraftClimate] = useState<ClimateProfile>(currentClimate);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodedCity[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [statusNote, setStatusNote] = useState<{ type: 'error' | 'info'; text: string } | null>(null);
  const [chosenColorHex, setChosenColorHex] = useState<string>(selectedFabricColor);

  useEffect(() => {
    if (isOpen) {
      setDraftClimate(currentClimate);
      setChosenColorHex(selectedFabricColor);
      setStatusNote(null);
    }
  }, [isOpen, currentClimate, selectedFabricColor]);

  const recommendation = useMemo(
    () => getWeatherOutfitRecommendation(draftClimate),
    [draftClimate]
  );

  // Keep chosen color aligned with newly selected season palette if user switches climate
  useEffect(() => {
    const inCurrentPalette = recommendation.colorPalette.some(
      (c) => c.hex.toLowerCase() === chosenColorHex.toLowerCase()
    );
    if (!inCurrentPalette && recommendation.colorPalette[0]) {
      setChosenColorHex(recommendation.colorPalette[0].hex);
    }
  }, [recommendation, chosenColorHex]);

  // Debounced city search
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const results = await searchCities(trimmed);
      setSearchResults(results);
      setIsSearching(false);
    }, 320);

    return () => clearTimeout(timer);
  }, [searchQuery, isOpen]);

  const handleAutoDetectLocation = () => {
    if (!navigator.geolocation) {
      setStatusNote({
        type: 'error',
        text: 'আপনার ব্রাউজার জিপিএস লোকেশন সাপোর্ট করে না; নিচে থেকে শহর বাছাই করুন।',
      });
      return;
    }

    setIsLocating(true);
    setStatusNote(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const live = await fetchWeatherForCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            undefined,
            undefined,
            'gps'
          );
          setDraftClimate(live);
          onUpdateClimate(live);
          setStatusNote({
            type: 'info',
            text: `${live.cityBn}-এর লাইভ আবহাওয়া আপডেট করা হয়েছে।`,
          });
        } catch {
          setStatusNote({
            type: 'error',
            text: 'আবহাওয়া সার্ভার থেকে তথ্য আনতে সমস্যা হয়েছে। ম্যানুয়ালি শহর বা ঋতু নির্বাচন করুন।',
          });
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setStatusNote({
          type: 'error',
          text: 'লোকেশন পারমিশন পাওয়া যায়নি। তালিকা থেকে গ্রাহকের শহর বাছাই করুন।',
        });
      },
      { enableHighAccuracy: false, timeout: 7000 }
    );
  };

  const handleSelectCityPreset = async (preset: CityPreset) => {
    const immediate = createPresetClimate(preset);
    setDraftClimate(immediate);
    onUpdateClimate(immediate);
    setIsLocating(true);
    setStatusNote(null);

    try {
      const live = await fetchWeatherForCoords(
        preset.latitude,
        preset.longitude,
        preset.cityBn,
        preset.cityEn,
        'preset'
      );
      setDraftClimate(live);
      onUpdateClimate(live);
    } catch {
      // Keep fallback preset climate quietly
    } finally {
      setIsLocating(false);
    }
  };

  const handleSelectSearchedCity = async (city: GeocodedCity) => {
    setSearchQuery('');
    setSearchResults([]);
    setIsLocating(true);
    setStatusNote(null);

    const matchedPreset = CITY_PRESETS.find(
      (p) => p.cityEn.toLowerCase() === city.name.toLowerCase()
    );
    const cityBn = matchedPreset ? matchedPreset.cityBn : city.admin1 && /[\u0980-\u09FF]/.test(city.admin1) ? city.admin1 : city.name;

    try {
      const live = await fetchWeatherForCoords(
        city.latitude,
        city.longitude,
        cityBn,
        city.name,
        'search'
      );
      live.country = city.country;
      setDraftClimate(live);
      onUpdateClimate(live);
    } catch {
      setStatusNote({
        type: 'error',
        text: `${city.name}-এর লাইভ তথ্য পাওয়া যায়নি। তাপমাত্রা স্লাইডার দিয়ে সেট করুন।`,
      });
    } finally {
      setIsLocating(false);
    }
  };

  const handleSelectSeason = (seasonId: SeasonId) => {
    const def = BENGAL_SEASONS.find((s) => s.id === seasonId) || BENGAL_SEASONS[0];
    const nextCode = seasonId === 'monsoon' ? 61 : seasonId === 'winter' ? 3 : 1;
    const decoded = decodeWeatherCode(nextCode);
    const updated: ClimateProfile = {
      ...draftClimate,
      season: seasonId,
      temperatureC: def.defaultTempC,
      humidity: def.defaultHumidity,
      weatherCode: nextCode,
      conditionBn: def.climateTagBn,
      conditionEn: decoded.conditionEn,
      source: 'manual',
      updatedAt: new Date().toISOString(),
    };
    setDraftClimate(updated);
    onUpdateClimate(updated);
  };

  const handleManualSliderChange = (nextTemp: number, nextHumidity: number) => {
    const nextSeason = determineSeasonFromClimate(nextTemp, nextHumidity, draftClimate.weatherCode);
    const updated: ClimateProfile = {
      ...draftClimate,
      temperatureC: nextTemp,
      humidity: nextHumidity,
      season: nextSeason,
      source: 'manual',
      updatedAt: new Date().toISOString(),
    };
    setDraftClimate(updated);
    onUpdateClimate(updated);
  };

  const handleApply = () => {
    onApplyRecommendation(draftClimate, recommendation, chosenColorHex);
    onClose();
  };

  const handleAskConsultant = () => {
    onApplyRecommendation(draftClimate, recommendation, chosenColorHex);
    if (onAskAiConsultant) {
      onAskAiConsultant(recommendation.aiPromptQuery);
    } else {
      window.dispatchEvent(
        new CustomEvent('gemini-query', { detail: { query: recommendation.aiPromptQuery } })
      );
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl bg-[#0b0e14] border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]"
        >
          {/* Modal Header */}
          <div className="px-6 py-4 bg-[#0e121b] border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <SeasonIcon season={draftClimate.season} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-white truncate">
                  আবহাওয়া ও ঋতুভিত্তিক পোশাক উপদেষ্টা
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{draftClimate.cityBn}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-amber-400 font-semibold">
                    {draftClimate.temperatureC}°C
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">আর্দ্রতা {draftClimate.humidity}%</span>
                  <span aria-hidden="true">·</span>
                  <span>{recommendation.seasonInfo.nameBn}</span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors border border-white/10 shrink-0"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
            {/* Top Controls Grid: Location Detection & Search + Manual Season/Sliders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Location & City Search Card */}
              <div className="lg:col-span-6 bg-[#0e121b] border border-white/10 rounded-2xl p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <span>গ্রাহকের এলাকা ও লাইভ আবহাওয়া</span>
                  </div>

                  <button
                    onClick={handleAutoDetectLocation}
                    disabled={isLocating}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    {isLocating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    <span>{isLocating ? 'খোঁজা হচ্ছে...' : 'অটো-লোকেশন ধরুন'}</span>
                  </button>
                </div>

                {/* City Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="শহরের নাম লিখুন (যেমন: Dhaka, Sylhet, London)..."
                    className="w-full bg-[#07090c] border border-white/10 focus:border-amber-400/60 rounded-xl pl-9 pr-9 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                  {isSearching && (
                    <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                  )}

                  {searchResults.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#121622] border border-white/15 rounded-xl shadow-2xl z-20 overflow-hidden divide-y divide-white/5">
                      {searchResults.map((city) => (
                        <button
                          key={city.id}
                          onClick={() => handleSelectSearchedCity(city)}
                          className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-amber-500/15 text-slate-200 flex items-center justify-between transition-colors"
                        >
                          <span className="font-semibold text-white">
                            {city.name}
                            {city.admin1 ? `, ${city.admin1}` : ''}
                          </span>
                          <span className="text-[11px] text-slate-400">{city.country}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick City Presets */}
                <div className="space-y-1.5">
                  <span className="text-[11px] text-slate-400 block">দ্রুত শহর প্রিসেট:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CITY_PRESETS.map((preset) => {
                      const active =
                        draftClimate.cityEn.toLowerCase() === preset.cityEn.toLowerCase();
                      return (
                        <button
                          key={preset.id}
                          onClick={() => handleSelectCityPreset(preset)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-amber-500 text-neutral-950 border-amber-400'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {preset.cityBn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {statusNote && (
                  <div
                    className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                      statusNote.type === 'error'
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{statusNote.text}</span>
                  </div>
                )}
              </div>

              {/* Bengali 6 Seasons & Manual Climate Override Card */}
              <div className="lg:col-span-6 bg-[#0e121b] border border-white/10 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">বাংলা ষড়ঋতু ও তাপমাত্রা নিয়ন্ত্রণ</span>
                  <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                    বাতাস {draftClimate.windKmh} km/h
                  </span>
                </div>

                {/* 6 Season Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {BENGAL_SEASONS.map((season) => {
                    const isActive = draftClimate.season === season.id;
                    return (
                      <button
                        key={season.id}
                        onClick={() => handleSelectSeason(season.id)}
                        className={`px-2.5 py-2 rounded-xl text-left border transition-colors flex items-center gap-2 ${
                          isActive
                            ? 'bg-amber-500/20 border-amber-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <SeasonIcon
                          season={season.id}
                          className={`w-3.5 h-3.5 shrink-0 ${season.accentClass}`}
                        />
                        <span className="text-xs font-bold truncate">
                          {season.nameBn.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Temperature & Humidity Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="bg-[#07090c] border border-white/10 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                        তাপমাত্রা
                      </span>
                      <span className="font-mono font-bold text-amber-400 tabular-nums">
                        {draftClimate.temperatureC}°C
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={44}
                      value={draftClimate.temperatureC}
                      onChange={(e) =>
                        handleManualSliderChange(Number(e.target.value), draftClimate.humidity)
                      }
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div className="bg-[#07090c] border border-white/10 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                        আর্দ্রতা (Humidity)
                      </span>
                      <span className="font-mono font-bold text-cyan-400 tabular-nums">
                        {draftClimate.humidity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={98}
                      value={draftClimate.humidity}
                      onChange={(e) =>
                        handleManualSliderChange(draftClimate.temperatureC, Number(e.target.value))
                      }
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Climate Summary Line */}
            <div className="bg-[#0e121b] border border-amber-500/25 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-amber-300">
                  {recommendation.seasonInfo.nameBn} · {recommendation.seasonInfo.monthsBn}
                </div>
                <p className="text-xs text-slate-300">{recommendation.comfortIndexBn}</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 font-mono tabular-nums shrink-0">
                <span className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-slate-400" />
                  {draftClimate.conditionBn}
                </span>
              </div>
            </div>

            {/* 4-Card Recommendation Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Fabric Selection */}
              <div className="bg-[#0e121b] border border-white/10 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Shirt className="w-4 h-4 text-sky-400" />
                  <span>উপযুক্ত কাপড় (Fabrics)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recommendation.recommendedFabrics.map((fab) => (
                    <span
                      key={fab}
                      className="px-3 py-1 rounded-lg bg-sky-500/15 border border-sky-400/30 text-sky-200 text-xs font-bold"
                    >
                      {fab}
                    </span>
                  ))}
                </div>
                <div className="text-xs text-slate-400 pt-1">
                  <span className="text-rose-300 font-semibold">এড়িয়ে চলুন: </span>
                  {recommendation.avoidFabricsBn.join(' · ')}
                </div>
              </div>

              {/* 2. Silhouette, Sleeves & Ease */}
              <div className="bg-[#0e121b] border border-white/10 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Scissors className="w-4 h-4 text-amber-400" />
                    <span>সিলুয়েট, হাতা ও নেকলাইন</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-300 tabular-nums">
                    ইজ: {recommendation.recommendedEaseCm}
                  </span>
                </div>
                <div className="text-xs text-slate-200 font-semibold">
                  সিলুয়েট: {recommendation.recommendedStyles.join(' · ')}
                </div>
                <div className="text-xs text-slate-300">
                  <span className="text-slate-400">হাতার ধরন: </span>
                  {recommendation.sleeveStyleBn}
                </div>
                <div className="text-xs text-slate-300">
                  <span className="text-slate-400">নেকলাইন: </span>
                  {recommendation.necklineBn}
                </div>
              </div>

              {/* 3. Lining, Interfacing & Tailor Care */}
              <div className="bg-[#0e121b] border border-white/10 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span>লাইনিং, ইন্টারফেসিং ও কাটিং টিপস</span>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className={recommendation.lining ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                    লাইনিং: {recommendation.lining ? 'প্রয়োজন (হ্যাঁ)' : 'প্রয়োজন নেই (না)'}
                  </span>
                  <span aria-hidden="true" className="text-white/20">·</span>
                  <span className={recommendation.interfacing ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                    ইন্টারফেসিং: {recommendation.interfacing ? 'হ্যাঁ' : 'না'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{recommendation.liningReasonBn}</p>
                <p className="text-xs text-amber-200/90 leading-relaxed border-t border-white/5 pt-2">
                  {recommendation.careTipBn}
                </p>
              </div>

              {/* 4. Climate Color Palette Selector */}
              <div className="bg-[#0e121b] border border-white/10 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Palette className="w-4 h-4 text-amber-400" />
                    <span>ঋতু-বান্ধব রঙের প্যালেট (৩D প্রিভিউর জন্য বাছাই করুন)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {recommendation.colorPalette.map((swatch) => {
                    const isSelected = chosenColorHex.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        onClick={() => setChosenColorHex(swatch.hex)}
                        className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2.5 ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-400 text-white'
                            : 'bg-[#07090c] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-lg border border-white/20 shrink-0 flex items-center justify-center"
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-neutral-950 drop-shadow" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{swatch.nameBn}</div>
                          <div className="text-[10px] text-slate-400 truncate">{swatch.reasonBn}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="px-6 py-4 bg-[#0e121b] border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
            <button
              onClick={handleAskConsultant}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>জেমিনি ওস্তাদের সাথে কাটিং প্ল্যান করুন</span>
            </button>

            <div className="flex items-center gap-2.5 justify-end">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold border border-white/10 transition-colors whitespace-nowrap"
              >
                বাতিল
              </button>
              <button
                onClick={handleApply}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-black flex items-center justify-center gap-2 transition-colors shadow-lg shadow-amber-500/20 whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>ডিজাইনে প্রয়োগ করুন</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
