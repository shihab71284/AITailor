import React from 'react';
import { Sparkles, Grid, Shuffle, Check, ArrowUpRight, Shirt, RefreshCw } from 'lucide-react';
import { SAMPLE_DRESSES, SampleDress } from '../data/sampleDresses';

interface SampleDressQuickPickerProps {
  selectedDressId: string | null;
  onSelectDress: (dress: SampleDress) => void;
  onOpenFullGallery: () => void;
  onRandomPick: () => void;
}

export default function SampleDressQuickPicker({
  selectedDressId,
  onSelectDress,
  onOpenFullGallery,
  onRandomPick
}: SampleDressQuickPickerProps) {
  const selectedDress = SAMPLE_DRESSES.find(d => d.id === selectedDressId);

  return (
    <div className="space-y-3">
      {/* Selected dress card display if one is selected */}
      {selectedDress && (
        <div className="p-3 bg-gradient-to-r from-amber-500/15 via-[#121622] to-sky-500/10 rounded-2xl border border-amber-500/30 flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-14 rounded-xl overflow-hidden border border-amber-400/40 shrink-0 relative shadow-sm">
              <img 
                src={selectedDress.thumbnailUrl} 
                alt={selectedDress.nameBn} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-0 inset-x-0 bg-amber-500 text-neutral-950 font-black text-[7px] text-center uppercase py-0.5">
                সক্রিয়
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded border border-amber-500/30 uppercase">
                  {selectedDress.categoryLabelBn}
                </span>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">
                  {selectedDress.estimatedFabric} গজ
                </span>
              </div>
              <h5 className="text-xs font-black text-white truncate mt-0.5">
                {selectedDress.nameBn}
              </h5>
              <p className="text-[10px] text-slate-400 truncate">
                {selectedDress.styles[0]} • {selectedDress.fabrics[0]?.split(' ')[0]}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1 shrink-0">
            <button
              onClick={onOpenFullGallery}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-[10px] rounded-lg transition-all shadow-sm flex items-center gap-1 active:scale-95"
              title="অন্য নমুনা বেছে নিন"
            >
              <span>পরিবর্তন</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              onClick={onRandomPick}
              className="p-1 text-slate-400 hover:text-amber-300 rounded-lg hover:bg-white/5 transition-all text-[9px] flex items-center justify-center"
              title="এলোমেলো অন্য একটি নমুনা দেখুন"
            >
              <Shuffle className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Horizontal mini-carousel of sample thumbnails */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            জনপ্রিয় নমুনা পোশাকের সম্ভার
          </span>
          <button
            onClick={onOpenFullGallery}
            className="text-[10px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
          >
            <span>সব দেখুন ({SAMPLE_DRESSES.length})</span>
            <Grid className="w-3 h-3" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
          {SAMPLE_DRESSES.map((dress) => {
            const isSelected = selectedDressId === dress.id;
            return (
              <button
                key={dress.id}
                onClick={() => onSelectDress(dress)}
                className={`
                  snap-start shrink-0 w-24 rounded-xl overflow-hidden border text-left transition-all relative group flex flex-col bg-[#10141f]
                  ${isSelected 
                    ? 'border-amber-400 ring-2 ring-amber-400/30 scale-[1.03] shadow-md shadow-amber-500/20' 
                    : 'border-white/10 hover:border-white/30 hover:scale-[1.02]'}
                `}
              >
                <div className="aspect-[4/5] w-full relative overflow-hidden bg-neutral-900">
                  <img 
                    src={dress.thumbnailUrl} 
                    alt={dress.nameBn} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  
                  {isSelected && (
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-neutral-950 flex items-center justify-center shadow-md">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}

                  <span className="absolute bottom-1 left-1 right-1 text-[8px] font-bold text-white line-clamp-1 leading-tight">
                    {dress.nameBn.split(' ')[0]}
                  </span>
                </div>
                <div className="p-1 text-center bg-[#0d1017]">
                  <span className="text-[8px] text-amber-400/90 font-mono block truncate">
                    {dress.fabrics[0]?.split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
