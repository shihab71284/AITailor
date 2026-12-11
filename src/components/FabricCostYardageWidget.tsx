import { useMemo, useState } from 'react';
import { Calculator, Ruler, Coins, Layers, Scissors, TrendingDown, ChevronDown, ChevronUp } from 'lucide-react';

export interface FabricCostYardageWidgetProps {
  styles: string[];
  fabrics: string[];
  garmentSize: string;
  onChangeGarmentSize: (size: 'S' | 'M' | 'L' | 'XL') => void;
  fabricWidth: string;
  onChangeFabricWidth: (width: string) => void;
  measurements: {
    height: string;
    weight: string;
    bust: string;
    waist: string;
    hip: string;
    back: string;
  };
  patternDetails: {
    seamAllowance: string;
    easeAmount: string;
    hemAllowance: string;
  };
  garmentDetails: {
    lining: boolean;
    interfacing: boolean;
  };
  estimatedFabric: string;
  costPerUnit: string;
  onChangeCostPerUnit: (val: string) => void;
  currency: string;
  onChangeCurrency: (curr: string) => void;
}

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function parseLocalizedNumber(input: string | number | undefined, fallback = 0): number {
  if (typeof input === 'number') return Number.isFinite(input) ? input : fallback;
  if (!input) return fallback;
  const normalized = String(input).replace(/[০-৯]/g, (ch) => BENGALI_DIGITS[ch] ?? ch);
  const match = normalized.match(/-?\d+(\.\d+)?/);
  if (!match) return fallback;
  const parsed = parseFloat(match[0]);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const SILHOUETTE_FACTORS: Record<string, { factor: number; labelBn: string }> = {
  'ব্লাউজ (Blouse)': { factor: 0.52, labelBn: 'ব্লাউজ (কম কাপড়)' },
  Mini: { factor: 0.78, labelBn: 'মিনি কাট' },
  Bodycon: { factor: 0.92, labelBn: 'বডিকন ফিট' },
  Shift: { factor: 0.96, labelBn: 'শিফট কাট' },
  Sheath: { factor: 0.96, labelBn: 'সিথ ফিট' },
  'কামিজ (Kameez)': { factor: 1.05, labelBn: 'কামিজ' },
  'A-line': { factor: 1.15, labelBn: 'এ-লাইন ঘের' },
  Midi: { factor: 1.22, labelBn: 'মিডি লেন্থ' },
  Wrap: { factor: 1.25, labelBn: 'র‍্যাপ ওভারল্যাপ' },
  Empire: { factor: 1.3, labelBn: 'এম্পায়ার প্লিট' },
  Maxi: { factor: 1.65, labelBn: 'ম্যাক্সি ফ্লোর-লেন্থ' },
  Ballgown: { factor: 2.25, labelBn: 'বলগাউন ফুল ঘের' },
};

export const FABRIC_MARKET_RATES: Record<string, { tk: number; usd: number; tierNoteBn: string }> = {
  'সুতি (Cotton)': { tk: 280, usd: 3, tierNoteBn: 'দেশি পিওর সুতি গড় বাজারদর' },
  'লিনেন (Linen)': { tk: 480, usd: 5, tierNoteBn: 'ব্রেথেবল প্রিমিয়াম লিনেন দর' },
  'জর্জেট (Georgette)': { tk: 380, usd: 4, tierNoteBn: 'ইমপোর্টেড সফট জর্জেট দর' },
  'শিফন (Chiffon)': { tk: 350, usd: 3.8, tierNoteBn: 'হালকা শিফন গড় বাজারদর' },
  'সিল্ক (Silk)': { tk: 950, usd: 10, tierNoteBn: 'হাফ-সিল্ক / কাতান বাজারদর' },
  'লেস (Lace)': { tk: 650, usd: 7, tierNoteBn: 'এমব্রয়ডারি লেস নেট দর' },
  'ভেলভেট (Velvet)': { tk: 850, usd: 9, tierNoteBn: 'মখমল / ভেলভেট গড় বাজারদর' },
};

export const SIZE_MULTIPLIERS: Record<string, { factor: number; labelBn: string }> = {
  S: { factor: 0.9, labelBn: 'ছোট (S)' },
  M: { factor: 1.0, labelBn: 'মাঝারি (M)' },
  L: { factor: 1.15, labelBn: 'বড় (L)' },
  XL: { factor: 1.3, labelBn: 'এক্সট্রা লার্জ (XL)' },
};

export function computeFabricYardage({
  styles,
  measurements,
  patternDetails,
  fabricWidth,
  garmentSize,
}: {
  styles: string[];
  measurements: { height: string; bust: string; hip: string };
  patternDetails: { seamAllowance: string; easeAmount: string; hemAllowance: string };
  fabricWidth: string;
  garmentSize: string;
}) {
  const heightCm = parseLocalizedNumber(measurements.height, 165);
  const bustCm = parseLocalizedNumber(measurements.bust, 90);
  const hipCm = parseLocalizedNumber(measurements.hip, 96);
  const seamCm = parseLocalizedNumber(patternDetails.seamAllowance, 1.5);
  const easeCm = parseLocalizedNumber(patternDetails.easeAmount, 5);
  const hemCm = parseLocalizedNumber(patternDetails.hemAllowance, 3);

  // Pick dominant silhouette multiplier
  let silhouetteFactor = 1.05;
  let dominantStyle = styles[0] || 'A-line';
  if (styles.length > 0) {
    let best = 0;
    for (const s of styles) {
      const entry = SILHOUETTE_FACTORS[s];
      if (entry && entry.factor > best) {
        best = entry.factor;
        dominantStyle = s;
      }
    }
    if (best > 0) silhouetteFactor = best;
  }

  // Base vertical + circumference need
  const bodyAllowanceFactor = Math.max(0.92, Math.min(1.35, (Math.max(bustCm, hipCm) + easeCm + seamCm * 2) / 102));
  const baseLengthCm = heightCm * 1.15 + hemCm * 2;
  const totalHeightCm = baseLengthCm * silhouetteFactor * bodyAllowanceFactor;

  const widthInches = Math.max(32, parseLocalizedNumber(fabricWidth, 44));
  const widthFactor = 44 / widthInches;

  const sizeEntry = SIZE_MULTIPLIERS[garmentSize] || SIZE_MULTIPLIERS.M;
  const rawYards = (totalHeightCm / 91.44) * widthFactor * sizeEntry.factor;
  const clampedYards = Math.max(1.2, Math.round(rawYards * 10) / 10);

  return {
    yards: clampedYards,
    meters: Math.round(clampedYards * 0.9144 * 100) / 100,
    silhouetteFactor,
    dominantStyle,
    sizeFactor: sizeEntry.factor,
    widthInches,
  };
}

export default function FabricCostYardageWidget({
  styles,
  fabrics,
  garmentSize,
  onChangeGarmentSize,
  fabricWidth,
  onChangeFabricWidth,
  measurements,
  patternDetails,
  garmentDetails,
  costPerUnit,
  onChangeCostPerUnit,
  currency,
  onChangeCurrency,
}: FabricCostYardageWidgetProps) {
  const [expanded, setExpanded] = useState(true);
  const [unitMode, setUnitMode] = useState<'yard' | 'meter'>('yard');
  const [priceTier, setPriceTier] = useState<'economy' | 'standard' | 'premium'>('standard');
  const [includeTailoringCharge, setIncludeTailoringCharge] = useState(true);
  const [tailoringCharge, setTailoringCharge] = useState('650');

  const calc = useMemo(
    () =>
      computeFabricYardage({
        styles,
        measurements,
        patternDetails,
        fabricWidth,
        garmentSize,
      }),
    [styles, measurements, patternDetails, fabricWidth, garmentSize]
  );

  const primaryFabric = fabrics[0] || 'সুতি (Cotton)';
  const marketMeta = FABRIC_MARKET_RATES[primaryFabric] || FABRIC_MARKET_RATES['সুতি (Cotton)'];

  const tierMultiplier = priceTier === 'economy' ? 0.8 : priceTier === 'premium' ? 1.45 : 1.0;
  const suggestedUnitPrice = Math.round(
    (currency === 'USD' ? marketMeta.usd : marketMeta.tk) * tierMultiplier
  );

  const activeUnitPrice = parseLocalizedNumber(costPerUnit, suggestedUnitPrice);
  const clothCost = calc.yards * activeUnitPrice;

  const liningYards = garmentDetails.lining ? Math.round(calc.yards * 0.7 * 10) / 10 : 0;
  const liningUnitCost = currency === 'USD' ? 1.5 : 120;
  const liningAndTrimCost =
    (garmentDetails.lining ? liningYards * liningUnitCost : 0) +
    (garmentDetails.interfacing ? (currency === 'USD' ? 1.2 : 90) : 0);

  const makingCost = includeTailoringCharge ? parseLocalizedNumber(tailoringCharge, 0) : 0;
  const grandTotal = Math.round(clothCost + liningAndTrimCost + makingCost);

  // Compare standard 15% wastage vs CADAM nesting saved amount
  const standardNoOptimizationCost = Math.round(clothCost * 1.15);
  const cadamSavedAmount = Math.max(0, standardNoOptimizationCost - Math.round(clothCost));

  const currencySymbol = currency === 'USD' ? '$' : '৳';

  const handleApplyTier = (tier: 'economy' | 'standard' | 'premium') => {
    setPriceTier(tier);
    const mult = tier === 'economy' ? 0.8 : tier === 'premium' ? 1.45 : 1.0;
    const nextPrice = Math.round((currency === 'USD' ? marketMeta.usd : marketMeta.tk) * mult);
    onChangeCostPerUnit(String(nextPrice));
  };

  const handleSwitchCurrency = (nextCurr: string) => {
    if (nextCurr === currency) return;
    onChangeCurrency(nextCurr);
    const nextPrice = Math.round((nextCurr === 'USD' ? marketMeta.usd : marketMeta.tk) * tierMultiplier);
    onChangeCostPerUnit(String(nextPrice));
    setTailoringCharge(nextCurr === 'USD' ? '12' : '650');
  };

  return (
    <section
      aria-label="ফ্যাব্রিক ইয়ার্ডেজ ও বাজারমূল্য ক্যালকুলেটর"
      className="bg-[#0e121b] border border-white/10 rounded-3xl overflow-hidden"
    >
      {/* Header Row */}
      <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate">
              ফ্যাব্রিক ইয়ার্ডেজ ও বাজারমূল্য ক্যালকুলেটর
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{calc.dominantStyle}</span>
              <span aria-hidden="true">·</span>
              <span>{primaryFabric.split(' ')[0]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">সাইজ {garmentSize}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{calc.widthInches}&quot; বহর</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Unit Switcher */}
          <div className="flex items-center gap-1 p-1 bg-[#080b10] border border-white/10 rounded-xl">
            <button
              onClick={() => setUnitMode('yard')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                unitMode === 'yard'
                  ? 'bg-amber-500 text-neutral-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              গজ (Yard)
            </button>
            <button
              onClick={() => setUnitMode('meter')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                unitMode === 'meter'
                  ? 'bg-amber-500 text-neutral-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              মিটার (m)
            </button>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
            aria-label={expanded ? 'সংকুচিত করুন' : 'বিস্তারিত দেখুন'}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10 bg-[#0a0d14]">
        <div className="p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Ruler className="w-3.5 h-3.5 text-amber-400" />
            <span>প্রয়োজনীয় মূল কাপড়</span>
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-white">
            {unitMode === 'yard' ? `${calc.yards.toFixed(1)} গজ` : `${calc.meters.toFixed(2)} মি.`}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400">
            {unitMode === 'yard' ? `≈ ${calc.meters.toFixed(2)} মিটার` : `≈ ${calc.yards.toFixed(1)} গজ`}
          </div>
        </div>

        <div className="p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>লাইনিং ও ইন্টারফেসিং</span>
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-sky-300">
            {garmentDetails.lining ? `${liningYards.toFixed(1)} গজ` : 'প্রয়োজন নেই'}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400">
            {currencySymbol}
            {Math.round(liningAndTrimCost).toLocaleString()} {garmentDetails.interfacing ? '· বকরমসহ' : ''}
          </div>
        </div>

        <div className="p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Coins className="w-3.5 h-3.5 text-emerald-400" />
            <span>কাপড়ের বাজারমূল্য</span>
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-emerald-400">
            {currencySymbol}
            {Math.round(clothCost).toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400">
            গজ প্রতি {currencySymbol}
            {activeUnitPrice.toLocaleString()}
          </div>
        </div>

        <div className="p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
            <span>সর্বমোট আনুমানিক বাজেট</span>
          </div>
          <div className="text-xl font-black font-mono tabular-nums text-amber-400">
            {currencySymbol}
            {grandTotal.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-emerald-400">
            CADAM সাশ্রয়: {currencySymbol}
            {cadamSavedAmount.toLocaleString()} (১৫%)
          </div>
        </div>
      </div>

      {/* Interactive Controls & Breakdown */}
      {expanded && (
        <div className="p-5 border-t border-white/10 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Customer Size & Width Quick Tuning */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-200 block">গ্রাহকের সাইজ ও কাপড়ের বহর</span>

              <div className="grid grid-cols-4 gap-1.5">
                {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => onChangeGarmentSize(sz)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold border transition-colors whitespace-nowrap ${
                      garmentSize === sz
                        ? 'bg-amber-500 text-neutral-950 border-amber-400'
                        : 'bg-[#080b10] border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {['৩৬ ইঞ্চি', '৪৪ ইঞ্চি', '৫৪ ইঞ্চি', '৬০ ইঞ্চি'].map((w) => (
                  <button
                    key={w}
                    onClick={() => onChangeFabricWidth(w)}
                    className={`py-1.5 rounded-xl text-[11px] font-mono font-semibold border transition-colors whitespace-nowrap ${
                      fabricWidth === w
                        ? 'bg-sky-500/20 text-sky-300 border-sky-400/50'
                        : 'bg-[#080b10] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {w.replace(' ইঞ্চি', '"')}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Market Price Tier & Custom Rate Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">বাজারদর (প্রতি গজ)</span>
                <div className="flex items-center gap-1 bg-[#080b10] p-0.5 rounded-lg border border-white/10">
                  <button
                    onClick={() => handleSwitchCurrency('TK')}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-colors ${
                      currency === 'TK' ? 'bg-white text-neutral-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    ৳ TK
                  </button>
                  <button
                    onClick={() => handleSwitchCurrency('USD')}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-colors ${
                      currency === 'USD' ? 'bg-white text-neutral-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    $ USD
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'economy', label: 'সাশ্রয়ী' },
                  { id: 'standard', label: 'স্ট্যান্ডার্ড' },
                  { id: 'premium', label: 'প্রিমিয়াম' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => handleApplyTier(tier.id as 'economy' | 'standard' | 'premium')}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-colors whitespace-nowrap ${
                      priceTier === tier.id
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                        : 'bg-[#080b10] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 bg-[#080b10] border border-white/10 rounded-xl px-3 py-2">
                <span className="text-xs font-mono text-slate-400">{currencySymbol}</span>
                <input
                  type="text"
                  value={costPerUnit}
                  onChange={(e) => onChangeCostPerUnit(e.target.value)}
                  className="w-full bg-transparent text-xs font-mono font-bold text-white focus:outline-none tabular-nums"
                  aria-label="প্রতি গজ কাপড়ের দাম"
                />
                <span className="text-[11px] text-slate-400 whitespace-nowrap">/ গজ</span>
              </div>
            </div>

            {/* 3. Tailoring Charge & Silhouette Multiplier Details */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-amber-400" />
                  দর্জির সেলাই মজুরি
                </span>
                <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeTailoringCharge}
                    onChange={(e) => setIncludeTailoringCharge(e.target.checked)}
                    className="rounded border-white/20 text-amber-500 focus:ring-0"
                  />
                  <span>মোট হিসাবে যোগ করুন</span>
                </label>
              </div>

              <div className="flex items-center gap-2 bg-[#080b10] border border-white/10 rounded-xl px-3 py-2">
                <span className="text-xs font-mono text-slate-400">{currencySymbol}</span>
                <input
                  type="text"
                  disabled={!includeTailoringCharge}
                  value={tailoringCharge}
                  onChange={(e) => setTailoringCharge(e.target.value)}
                  className="w-full bg-transparent text-xs font-mono font-bold text-white focus:outline-none tabular-nums disabled:opacity-40"
                  aria-label="দর্জির সেলাই মজুরি"
                />
                <span className="text-[11px] text-slate-400 whitespace-nowrap">মজুরি</span>
              </div>

              <div className="text-[11px] text-slate-400 leading-relaxed">
                সিলুয়েট গুণক <span className="font-mono text-amber-300 tabular-nums">{calc.silhouetteFactor.toFixed(2)}×</span> ·{' '}
                সাইজ গুণক <span className="font-mono text-sky-300 tabular-nums">{calc.sizeFactor.toFixed(2)}×</span> ·{' '}
                {marketMeta.tierNoteBn}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
