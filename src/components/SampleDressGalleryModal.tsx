import React, { useState, useMemo } from 'react';
import { 
  X, Sparkles, Wand2, Search, Check, Filter, Layers, 
  Ruler, Shirt, Eye, Shuffle, ArrowRight, Upload, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SAMPLE_DRESSES, DRESS_CATEGORIES, SampleDress } from '../data/sampleDresses';

interface SampleDressGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSample: (dress: SampleDress) => void;
  selectedDressId?: string | null;
  onUploadCustomPhoto?: () => void;
}

export default function SampleDressGalleryModal({
  isOpen,
  onClose,
  onSelectSample,
  selectedDressId,
  onUploadCustomPhoto
}: SampleDressGalleryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePreviewDress, setActivePreviewDress] = useState<SampleDress | null>(SAMPLE_DRESSES[0]);

  // Filter dresses based on category and search query
  const filteredDresses = useMemo(() => {
    return SAMPLE_DRESSES.filter(dress => {
      const matchesCategory = selectedCategory === 'all' || dress.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesSearch = 
        dress.nameBn.toLowerCase().includes(q) ||
        dress.nameEn.toLowerCase().includes(q) ||
        dress.descriptionBn.toLowerCase().includes(q) ||
        dress.styles.some(s => s.toLowerCase().includes(q)) ||
        dress.fabrics.some(f => f.toLowerCase().includes(q)) ||
        dress.tags.some(t => t.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleRandomPick = () => {
    const randomIndex = Math.floor(Math.random() * SAMPLE_DRESSES.length);
    const randomDress = SAMPLE_DRESSES[randomIndex];
    setActivePreviewDress(randomDress);
    onSelectSample(randomDress);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="w-full max-w-6xl bg-[#0c0f17] border border-amber-500/20 rounded-[32px] shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[92vh] my-auto relative"
      >
        {/* Glow Accents */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-sky-500/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/40 relative z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/20 to-neutral-900 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white tracking-wide uppercase">
                  বিভিন্ন ধরনের নমুনা পোশাক থেকে ডিজাইন শুরু করুন
                </h3>
                <span className="text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  {SAMPLE_DRESSES.length}টি কিউরেটেড স্টাইল
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                যেকোনো একটি পোশাক নির্বাচন করুন — স্বয়ংক্রিয়ভাবে উচ্চমানের ছবি, ৩D প্যারামিটার, প্যাটার্ন ড্রাফট এবং কাটিং স্পেক লোড হবে।
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto">
            {/* Surprise me random button */}
            <button
              onClick={handleRandomPick}
              className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
              title="যেকোনো একটি এলোমেলো নমুনা নিয়ে শুরু করুন"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              <span>আমাকে অনুপ্রাণিত করুন (Surprise)</span>
            </button>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-all border border-transparent hover:border-white/10"
              title="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 sm:px-6 bg-[#090c13] border-b border-white/5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 relative z-10 shrink-0">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {DRESS_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`
                  px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 border
                  ${selectedCategory === cat.id
                    ? 'bg-amber-500 text-neutral-950 border-amber-400 font-black shadow-md shadow-amber-500/20 scale-[1.02]'
                    : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-white'}
                `}
              >
                {cat.labelBn}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[200px] sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="পোশাক বা কাপড় খুঁজুন..."
              className="w-full bg-[#121622] border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/60"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Modal Main Content Area: Split Grid (Left Gallery, Right Detail Preview) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
          
          {/* Left Side: Dress Cards Grid (7 cols) */}
          <div className="lg:col-span-7 xl:col-span-8 p-4 sm:p-6 overflow-y-auto custom-scrollbar border-b lg:border-b-0 lg:border-r border-white/5 max-h-[500px] lg:max-h-none">
            {filteredDresses.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Filter className="w-6 h-6 text-slate-500" />
                </div>
                <p className="text-sm font-bold text-slate-300">কোনো নমুনা পোশাক পাওয়া যায়নি</p>
                <p className="text-xs text-slate-500">অন্য কোনো ক্যাটাগরি বা ভিন্ন কিওয়ার্ড দিয়ে অনুসন্ধান করুন।</p>
                <button
                  onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
                  className="px-3 py-1.5 bg-amber-500/20 text-amber-300 rounded-xl text-xs font-bold border border-amber-500/30"
                >
                  সব দেখুন
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredDresses.map((dress) => {
                  const isSelected = selectedDressId === dress.id;
                  const isActivePreview = activePreviewDress?.id === dress.id;

                  return (
                    <motion.div
                      key={dress.id}
                      onClick={() => setActivePreviewDress(dress)}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18 }}
                      className={`
                        group relative rounded-2xl overflow-hidden border cursor-pointer transition-all flex flex-col bg-[#10141f]
                        ${isActivePreview 
                          ? 'border-amber-400/80 ring-2 ring-amber-400/30 shadow-xl shadow-amber-500/10' 
                          : 'border-white/10 hover:border-white/25'}
                      `}
                    >
                      {/* Dress Photo Thumbnail */}
                      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-900">
                        <img 
                          src={dress.thumbnailUrl} 
                          alt={dress.nameBn} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                        
                        {/* Top Category Badge */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                          <span className="text-[9px] font-bold text-white bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10">
                            {dress.categoryLabelBn}
                          </span>
                          {isSelected && (
                            <span className="flex items-center gap-1 text-[9px] font-black bg-emerald-500 text-neutral-950 px-2 py-0.5 rounded-full shadow-md">
                              <Check className="w-3 h-3" /> সক্রিয়
                            </span>
                          )}
                        </div>

                        {/* Bottom Overlay Title on Image */}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 space-y-0.5">
                          <h4 className="text-xs font-black text-white line-clamp-1 leading-snug">
                            {dress.nameBn}
                          </h4>
                          <p className="text-[10px] text-amber-300/90 font-medium line-clamp-1">
                            {dress.nameEn}
                          </p>
                        </div>
                      </div>

                      {/* Card Meta Content */}
                      <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1">
                            {dress.styles.slice(0, 2).map(s => (
                              <span key={s} className="text-[9px] font-bold bg-white/5 text-slate-300 px-1.5 py-0.5 rounded border border-white/5">
                                {s}
                              </span>
                            ))}
                            <span className="text-[9px] font-bold bg-sky-500/10 text-sky-300 px-1.5 py-0.5 rounded border border-sky-500/20">
                              {dress.fabrics[0]?.split(' ')[0]}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                            {dress.descriptionBn}
                          </p>
                        </div>

                        {/* Quick Selection Action Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSample(dress);
                            onClose();
                          }}
                          className={`
                            w-full py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all
                            ${isSelected
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-md active:scale-95'}
                          `}
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>{isSelected ? 'লোড করা আছে' : 'ডিজাইন শুরু করুন'}</span>
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Side: Active Dress Deep Dive Inspector (5 cols) */}
          {activePreviewDress && (
            <div className="lg:col-span-5 xl:col-span-4 p-5 sm:p-6 bg-[#0a0d14] flex flex-col justify-between overflow-y-auto custom-scrollbar space-y-4">
              
              <div className="space-y-4">
                {/* Highlight Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    {activePreviewDress.highlight}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ID: {activePreviewDress.id}
                  </span>
                </div>

                {/* Big Preview Image */}
                <div className="relative aspect-[16/11] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-neutral-950">
                  <img 
                    src={activePreviewDress.imageUrl} 
                    alt={activePreviewDress.nameBn} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-white bg-black/60 px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10">
                      {activePreviewDress.nameBn}
                    </span>
                    <span className="text-[10px] font-mono text-amber-300 font-bold bg-black/60 px-2 py-1 rounded-lg">
                      {activePreviewDress.estimatedFabric} গজ কাপড়
                    </span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h4 className="text-base font-black text-white">{activePreviewDress.nameBn}</h4>
                  <p className="text-xs text-slate-400 font-medium">{activePreviewDress.nameEn}</p>
                  <p className="text-xs text-slate-300 leading-relaxed mt-2 bg-white/5 p-3 rounded-xl border border-white/5">
                    {activePreviewDress.descriptionBn}
                  </p>
                </div>

                {/* Technical Specifications Grid */}
                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    টেইলরিং ও প্যাটার্ন স্পেসিফিকেশন:
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-[#121622] p-2.5 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-400 block font-bold">সিলুয়েট</span>
                      <span className="text-white font-bold">{activePreviewDress.styles.join(', ')}</span>
                    </div>
                    <div className="bg-[#121622] p-2.5 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-400 block font-bold">কাপড়ের টাইপ</span>
                      <span className="text-sky-300 font-bold">{activePreviewDress.fabrics.join(', ')}</span>
                    </div>
                    <div className="bg-[#121622] p-2.5 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-400 block font-bold">কাপড়ের বহর</span>
                      <span className="text-amber-300 font-mono font-bold">{activePreviewDress.fabricWidth}</span>
                    </div>
                    <div className="bg-[#121622] p-2.5 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-400 block font-bold">উপলক্ষ</span>
                      <span className="text-slate-200 font-medium">{activePreviewDress.occasions.join(', ')}</span>
                    </div>
                  </div>
                </div>

                {/* Construction details */}
                <div className="bg-[#121622] p-3 rounded-xl border border-white/5 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 font-medium">লাইনিং:</span>
                    <span className="font-bold">{activePreviewDress.garmentDetails.lining ? 'হ্যাঁ (Lined)' : 'না'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 font-medium">ইন্টারফেসিং:</span>
                    <span className="font-bold">{activePreviewDress.garmentDetails.interfacing ? 'প্রয়োজন' : 'নেই'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 font-medium">প্যাটার্ন ডার্ট:</span>
                    <span className="font-bold text-amber-300/90">{activePreviewDress.patternDetails.dartType}</span>
                  </div>
                  <div className="pt-1 border-t border-white/5 text-[10px] text-slate-400">
                    <span className="text-amber-400 font-bold">দর্জি নোট: </span>
                    {activePreviewDress.suggestedNotesBn}
                  </div>
                </div>

              </div>

              {/* Primary Launch Action Button */}
              <div className="pt-3 space-y-2">
                <button
                  onClick={() => {
                    onSelectSample(activePreviewDress);
                    onClose();
                  }}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 font-black text-xs uppercase tracking-wider rounded-2xl transition-all shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 active:scale-95"
                >
                  <Wand2 className="w-4 h-4 text-neutral-950" />
                  <span>এই নমুনা পোশাকে কাস্টমাইজেশন শুরু করুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {onUploadCustomPhoto && (
                  <button
                    onClick={() => {
                      onClose();
                      onUploadCustomPhoto();
                    }}
                    className="w-full py-2 px-3 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>অথবা নিজের তোলা পোশাকের ছবি আপলোড করুন</span>
                  </button>
                )}
              </div>

            </div>
          )}

        </div>

      </motion.div>
    </div>
  );
}
