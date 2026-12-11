/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wand2, 
  Settings2, 
  Ruler, 
  ListOrdered, 
  Scissors, 
  Sparkles,
  ChevronRight,
  Info,
  Layers,
  HelpCircle,
  Maximize2,
  Menu,
  X,
  CloudSun
} from 'lucide-react';
import ReadyPrompts from './components/ReadyPrompts';
import PromptBuilder from './components/PromptBuilder';
import SizingModifiers from './components/SizingModifiers';
import WorkflowGuide from './components/WorkflowGuide';
import AISuggestions from './components/AISuggestions';
import { SAMPLE_DRESSES, SampleDress } from './data/sampleDresses';
import SampleDressGalleryModal from './components/SampleDressGalleryModal';
import WeatherAdvisorModal from './components/WeatherAdvisorModal';
import {
  BENGAL_SEASONS,
  ClimateProfile,
  WeatherOutfitRecommendation,
  getDefaultClimate,
} from './services/weatherService';

type Tab = 'builder' | 'ready' | 'sizing' | 'workflow';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('builder');
  const [showAiSidebar, setShowAiSidebar] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [showSampleGallery, setShowSampleGallery] = useState(false);
  const [selectedSampleDress, setSelectedSampleDress] = useState<SampleDress | null>(null);
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [activeClimate, setActiveClimate] = useState<ClimateProfile>(() => {
    try {
      const saved = localStorage.getItem('tailor_climate');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return getDefaultClimate();
  });
  const [activeFabricColor, setActiveFabricColor] = useState<string>('#d4af37');
  const [pendingWeatherApply, setPendingWeatherApply] = useState<{
    climate: ClimateProfile;
    recommendation: WeatherOutfitRecommendation;
    colorHex: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('tailor_climate', JSON.stringify(activeClimate));
    } catch {
      // ignore storage errors
    }
  }, [activeClimate]);

  // Monitor scroll for premium floating header effects
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectSampleAndOpenBuilder = (dress: SampleDress) => {
    setSelectedSampleDress(dress);
    setActiveTab('builder');
  };

  const handleApplyWeatherRecommendation = (
    climate: ClimateProfile,
    recommendation: WeatherOutfitRecommendation,
    chosenColorHex: string
  ) => {
    setActiveClimate(climate);
    setActiveFabricColor(chosenColorHex);
    setActiveTab('builder');
    setPendingWeatherApply({
      climate,
      recommendation,
      colorHex: chosenColorHex,
      nonce: Date.now(),
    });
  };

  const handleAskClimateConsultant = (query: string) => {
    setActiveTab('builder');
    setShowAiSidebar(true);
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('gemini-query', { detail: { query } }));
    }, 120);
  };

  const activeSeasonShort =
    BENGAL_SEASONS.find((s) => s.id === activeClimate.season)?.nameBn.split(' ')[0] || 'গ্রীষ্মকাল';

  const tabs = [
    { id: 'builder', label: 'ডিজাইন ল্যাব (CADAM)', icon: Settings2, desc: '3D/2D ড্রাফটিং ও প্রম্পট বিল্ডার' },
    { id: 'ready', label: 'তৈরি প্রম্পট', icon: Wand2, desc: 'প্রফেশনাল ডিজাইনিং প্রম্পট' },
    { id: 'sizing', label: 'ফিটিং মডিফায়ার', icon: Ruler, desc: 'শরীরের গঠন পরিমাপ সূত্র' },
    { id: 'workflow', label: 'কাজের ধাপসমূহ', icon: ListOrdered, desc: 'ধাপে ধাপে সেলাই গাইড' },
  ] as const;

  return (
    <div className="min-h-screen bg-[#07090c] text-slate-300 antialiased selection:bg-amber-500/30 selection:text-white">
      
      {/* Decorative Golden Line Accent at top */}
      <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-500 sticky top-0 z-50 shadow-[0_2px_20px_rgba(245,158,11,0.2)]" />

      {/* Luxury Minimal Header */}
      <header className={`sticky top-1 z-40 transition-all duration-300 border-b ${
        scrolled 
          ? 'bg-[#0f131a]/95 backdrop-blur-xl border-amber-500/20 py-3 mx-4 rounded-b-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]' 
          : 'bg-transparent border-white/5 py-4 px-6'
      }`}>
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          
          {/* Logo Brand with Neon Dot */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-neutral-900 to-amber-950 p-2.5 rounded-xl border border-amber-500/20 shadow-lg shadow-amber-500/5 group flex items-center justify-center">
              <Scissors className="w-5 h-5 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white font-sans">Tailor.bd</span>
                <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-mono font-bold">STUDIO LIVE</span>
              </div>
              <p className="text-[9px] text-slate-400 uppercase font-black tracking-[0.2em] leading-none mt-1">AI Bespoke Fashion Workbench</p>
            </div>
          </div>

          {/* Quick Studio Status Overlay */}
          <div className="hidden lg:flex items-center gap-6 text-[11px] text-slate-400">
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-slate-300">Gemini 3.5 Omni Flash Active</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-medium">CADAM Engine Enabled</span>
            </div>
          </div>

          {/* Action Buttons: Weather Climate Widget, Sample Dresses Showcase & AI Toggle */}
          <div className="flex items-center gap-2">
            {/* Top Bar Weather & Season Climate Widget */}
            <button
              onClick={() => setShowWeatherModal(true)}
              className="px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 border border-cyan-500/30 whitespace-nowrap shrink-0 active:scale-95"
              title="গ্রাহকের এলাকার ঋতু, তাপমাত্রা ও আবহাওয়া অনুযায়ী পোশাক সাজেশন"
            >
              <CloudSun className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="hidden sm:inline">{activeClimate.cityBn}</span>
              <span className="font-mono tabular-nums text-amber-300 font-extrabold">
                {activeClimate.temperatureC}°C
              </span>
              <span className="hidden md:inline text-slate-400" aria-hidden="true">·</span>
              <span className="hidden md:inline text-slate-200">{activeSeasonShort}</span>
            </button>

            {/* Direct Trigger for Sample Dress Selection */}
            <button 
              onClick={() => setShowSampleGallery(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/10 hover:from-amber-500/30 hover:to-yellow-500/25 text-amber-300 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)] active:scale-95 whitespace-nowrap shrink-0"
              title="বিভিন্ন ধরনের নমুনা পোশাকের ছবি থেকে শুরু করুন"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">নমুনা পোশাক</span>
              <span className="sm:hidden">নমুনা</span>
              <span className="text-[9px] bg-amber-500/30 px-1.5 py-0.5 rounded font-mono font-bold text-amber-200">
                {SAMPLE_DRESSES.length}
              </span>
            </button>

            {/* AI Toggle for quick layouts */}
            <button 
              onClick={() => setShowAiSidebar(!showAiSidebar)}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                showAiSidebar 
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 hidden sm:inline" />
              <span>জেমিনি ওস্তাদ</span>
              <span className="text-[9px] bg-black/40 px-1.5 py-0.5 rounded-md text-slate-400 font-mono">
                {showAiSidebar ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="max-w-[1600px] mx-auto px-4 lg:px-6 py-6 transition-all duration-300">
        
        {/* Workspace banner introduction with Quick Sample Dress Starter Strip */}
        <div className="mb-6 p-4 md:p-6 bg-gradient-to-r from-amber-950/20 via-neutral-900/60 to-cyan-950/10 rounded-3xl border border-white/5 space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-black text-white tracking-wide uppercase">পেশাদার ফ্যাশন ডিজাইন উইং (Studio Core)</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                নমুনা পোশাকের ছবি বেছে নিয়ে শুরু করুন অথবা নিজের পোশাকের ছবি আপলোড করুন; নিখুঁত শরীরের মাপ দিন এবং জেমিনি ওমনি দর্জি ওস্তাদের সাথে পোশাকের সাশ্রয়ী কাটিং পরামর্শ নিয়ে প্রফেশনাল প্রম্পট তৈরি করুন।
              </p>
            </div>
            <div className="flex items-center gap-1 bg-black/40 p-1.5 rounded-2xl border border-white/5 shrink-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-300
                    ${activeTab === tab.id 
                      ? 'bg-amber-500 text-neutral-950 shadow-lg shadow-amber-500/20 scale-[1.03]' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}
                  `}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dedicated Sample Outfit Quick Launch Bar */}
          <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300 shrink-0">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>নমুনা পোশাকের ছবি থেকে ১-ক্লিকে শুরু করুন:</span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
              {SAMPLE_DRESSES.slice(0, 4).map((dress) => (
                <button
                  key={dress.id}
                  onClick={() => handleSelectSampleAndOpenBuilder(dress)}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/40 rounded-xl text-xs text-slate-200 hover:text-white transition-all shrink-0 group active:scale-95"
                >
                  <div className="w-5 h-5 rounded-lg overflow-hidden border border-white/10 shrink-0">
                    <img src={dress.thumbnailUrl} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <span className="truncate max-w-[130px] font-medium">{dress.nameBn}</span>
                </button>
              ))}

              <button
                onClick={() => setShowSampleGallery(true)}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1 active:scale-95"
              >
                <span>সব দেখুন ({SAMPLE_DRESSES.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Workspace Splitting: Full 3-column workbench for Design Lab, 2-column for other guides */}
        {activeTab === 'builder' ? (
          <div className="w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key="builder"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="bg-[#0b0e14] rounded-[32px] p-4 lg:p-6 border border-white/10 shadow-2xl relative overflow-hidden"
              >
                {/* Visual grid watermark inside container */}
                <div className="absolute inset-0 seam-grid opacity-[0.03] pointer-events-none" />
                
                <PromptBuilder 
                  isRightOpen={showAiSidebar} 
                  onToggleRightOpen={() => setShowAiSidebar(!showAiSidebar)} 
                  externalSelectedSampleDress={selectedSampleDress}
                  onSampleDressApplied={() => setSelectedSampleDress(null)}
                  activeClimate={activeClimate}
                  activeFabricColor={activeFabricColor}
                  onFabricColorChange={setActiveFabricColor}
                  onOpenWeatherModal={() => setShowWeatherModal(true)}
                  pendingWeatherApply={pendingWeatherApply}
                  onWeatherApplied={() => setPendingWeatherApply(null)}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Core Guide Content Desk */}
            <div className={`transition-all duration-300 ${
              showAiSidebar ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'
            } space-y-6`}>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="bg-[#0f131a] rounded-[32px] p-6 md:p-8 border border-white/5 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute inset-0 seam-grid opacity-[0.03] pointer-events-none" />
                  
                  {activeTab === 'ready' && <ReadyPrompts />}
                  {activeTab === 'sizing' && <SizingModifiers />}
                  {activeTab === 'workflow' && <WorkflowGuide />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Persistent Gemini Omni Flash Consultation Suite for other tabs */}
            {showAiSidebar && (
              <div className="lg:col-span-5 xl:col-span-4 sticky top-24">
                <div className="relative overflow-hidden bg-[#0d1017] rounded-[32px] border border-amber-500/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-1">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-[60px]" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-[60px]" />
                  <AISuggestions />
                </div>
              </div>
            )}

          </div>
        )}
      </main>

      {/* Luxury Brand Footer */}
      <footer className="w-full py-12 px-6 border-t border-white/5 bg-[#040609]/80 mt-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 seam-grid opacity-[0.02] pointer-events-none" />
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <div className="flex items-center justify-center gap-2 text-slate-400">
            <Scissors className="w-4 h-4 text-amber-500" />
            <span className="text-xs uppercase font-bold tracking-[0.2em] text-slate-300">Tailor.bd Professional Suite</span>
          </div>
          <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
            একটি কৃত্রিম বুদ্ধিমত্তা সমৃদ্ধ ওমনি ড্রাফটিং পোর্টফোলিও। সুক্ষ্ম কাটিং চার্ট, ১৫% সাশ্রয়ী প্যাটার্ন বিন্যাস এবং কাপড়ের ফোল্ড বিশ্লেষণ।
          </p>
          <div className="pt-4 flex justify-center gap-4 text-[10px] text-slate-600 font-mono">
            <span>Tailor.bd Studio Client — v1.5.0</span>
            <span>•</span>
            <span>Gemini Omni Ultra Core Integration</span>
          </div>
        </div>
      </footer>

      {/* Global Sample Dress Showcase & Selector Modal */}
      <SampleDressGalleryModal
        isOpen={showSampleGallery}
        onClose={() => setShowSampleGallery(false)}
        onSelectSample={(dress) => {
          handleSelectSampleAndOpenBuilder(dress);
        }}
        selectedDressId={selectedSampleDress?.id}
        onUploadCustomPhoto={() => {
          setActiveTab('builder');
        }}
      />

      {/* Global Weather & Season Smart Outfit Advisor Modal */}
      <WeatherAdvisorModal
        isOpen={showWeatherModal}
        onClose={() => setShowWeatherModal(false)}
        currentClimate={activeClimate}
        selectedFabricColor={activeFabricColor}
        onUpdateClimate={setActiveClimate}
        onApplyRecommendation={handleApplyWeatherRecommendation}
        onAskAiConsultant={handleAskClimateConsultant}
      />
    </div>
  );
}


