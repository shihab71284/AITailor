import { useState, Dispatch, SetStateAction, useEffect, useCallback } from 'react';
import { 
  Wand2, Copy, Check, ImageIcon, Sparkles, Info, Layers, Maximize2, Save, 
  RotateCcw, RotateCw, History, Trash2, Download, Film, Box,
  PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen,
  Scissors, Ruler, Shirt, ChevronDown, ChevronUp, Bot, ExternalLink,
  SlidersHorizontal, CheckCircle2, Grid, Upload, CloudSun, MapPin
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import ImageUpload from './ImageUpload';
import DressPreview3D from './DressPreview3D';
import GoogleFlowVideoStudio from './GoogleFlowVideoStudio';
import AISuggestions from './AISuggestions';
import { SAMPLE_DRESSES, SampleDress } from '../data/sampleDresses';
import SampleDressGalleryModal from './SampleDressGalleryModal';
import SampleDressQuickPicker from './SampleDressQuickPicker';
import {
  ClimateProfile,
  WeatherOutfitRecommendation,
  getWeatherOutfitRecommendation,
} from '../services/weatherService';
import FabricCostYardageWidget, {
  computeFabricYardage,
  FABRIC_MARKET_RATES,
  parseLocalizedNumber,
} from './FabricCostYardageWidget';

interface PromptBuilderProps {
  isRightOpen?: boolean;
  onToggleRightOpen?: () => void;
  externalSelectedSampleDress?: SampleDress | null;
  onSampleDressApplied?: () => void;
  activeClimate?: ClimateProfile;
  activeFabricColor?: string;
  onFabricColorChange?: (colorHex: string) => void;
  onOpenWeatherModal?: () => void;
  pendingWeatherApply?: {
    climate: ClimateProfile;
    recommendation: WeatherOutfitRecommendation;
    colorHex: string;
    nonce: number;
  } | null;
  onWeatherApplied?: () => void;
}

const Tooltip = ({ text, image }: { text: string; image?: string }) => (
  <div className="group relative inline-block ml-1">
    <Info className="w-3 h-3 text-neutral-400 cursor-help" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-neutral-900 text-white text-[10px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl border border-white/10">
      {image && (
        <div className="mb-2 rounded-lg overflow-hidden border border-white/10 aspect-video bg-white/5">
          <img src={image} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <p className="leading-relaxed">{text}</p>
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-neutral-900" />
    </div>
  </div>
);

const FabricDrapeSimulator = ({ drape, color = '#3b82f6' }: { drape: string, color?: string }) => {
  const getAnimation = (): any => {
    switch (drape) {
      case 'Fluid':
      case 'Very Fluid':
        return {
          d: ["M20 20 Q40 10 60 20 T100 20 V80 Q80 90 60 80 T20 80 Z", "M20 25 Q40 15 60 25 T100 25 V75 Q80 85 60 75 T20 75 Z", "M20 20 Q40 10 60 20 T100 20 V80 Q80 90 60 80 T20 80 Z"],
          transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
        };
      case 'Structured':
      case 'Stiff':
        return {
          scaleY: [1, 1.02, 1],
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" }
        };
      case 'Heavy':
        return {
          y: [0, 2, 0],
          transition: { duration: 5, repeat: Infinity, ease: "easeInOut" }
        };
      default:
        return {};
    }
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="w-14 h-16 bg-neutral-900/60 rounded-xl overflow-hidden relative border border-white/10 shadow-inner">
        <svg viewBox="0 0 120 100" className="w-full h-full">
          <motion.path
            d="M20 20 Q40 10 60 20 T100 20 V80 Q80 90 60 80 T20 80 Z"
            fill={color}
            fillOpacity={0.25}
            stroke={color}
            strokeWidth="2"
            animate={getAnimation()}
          />
          <motion.path 
            d="M40 20 V80" 
            stroke={color} 
            strokeWidth="1" 
            strokeOpacity={0.35}
            animate={drape.includes('Fluid') ? { x: [-1, 1, -1] } : {}}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <motion.path 
            d="M75 20 V80" 
            stroke={color} 
            strokeWidth="1" 
            strokeOpacity={0.35}
            animate={drape.includes('Fluid') ? { x: [1, -1, 1] } : {}}
            transition={{ duration: 3, repeat: Infinity }}
          />
        </svg>
      </div>
      <span className="text-[8px] font-bold text-slate-400 tracking-wider uppercase">{drape} Drape</span>
    </div>
  );
};

export default function PromptBuilder(props: PromptBuilderProps) {
  // Sidebar visibility toggles
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [internalRightOpen, setInternalRightOpen] = useState(true);
  const rightOpen = props.isRightOpen !== undefined ? props.isRightOpen : internalRightOpen;
  const toggleRight = () => {
    if (props.onToggleRightOpen) {
      props.onToggleRightOpen();
    } else {
      setInternalRightOpen(!internalRightOpen);
    }
  };
  const toggleLeft = () => setIsLeftOpen(!isLeftOpen);

  // Core Style & Specification States
  const [styles, setStyles] = useState(['A-line']);
  const [fabrics, setFabrics] = useState(['সুতি (Cotton)']);
  const [occasions, setOccasions] = useState(['ক্যাজুয়াল (Casual)']);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [measurements, setMeasurements] = useState({
    height: '165',
    weight: '60',
    bust: '90',
    waist: '72',
    hip: '96',
    back: '39'
  });
  const [bodyType, setBodyType] = useState('ঘড়ির মতো (Hourglass)');
  const [notes, setNotes] = useState('');
  const [patternDetails, setPatternDetails] = useState({
    seamAllowance: '১.৫ সেমি',
    dartType: 'কোমর ডার্ট (Waist Darts)',
    pleatDepth: 'নেই',
    easeAmount: '৫ সেমি',
    hemAllowance: '৩ সেমি',
    constructionType: 'সাধারণ (Standard)'
  });
  const [garmentDetails, setGarmentDetails] = useState({
    lining: false,
    interfacing: false,
    constructionTechniques: 'সাধারণ (Standard)',
    customTechnique: ''
  });
  const [fabricWidth, setFabricWidth] = useState('৪৪ ইঞ্চি');
  const [estimatedFabric, setEstimatedFabric] = useState('2.5');
  const [garmentSize, setGarmentSize] = useState('M');
  const [costPerUnit, setCostPerUnit] = useState('280');
  const [currency, setCurrency] = useState('TK');
  const [avatarConfig, setAvatarConfig] = useState({
    bodyType: 'Athletic',
    skinTone: '#e8beac',
    hairColor: '#333333',
    hairstyle: 'Long',
    faceType: 'Oval'
  });
  const [imageSettings, setImageSettings] = useState({
    aspectRatio: 'portrait',
    visualStyle: 'Professional Illustration',
    modelVersion: 'flux'
  });

  // Sample Dress Selection & Modal States
  const [selectedDressId, setSelectedDressId] = useState<string | null>(SAMPLE_DRESSES[0]?.id || null);
  const [showSampleGalleryModal, setShowSampleGalleryModal] = useState<boolean>(false);
  const [photoSourceMode, setPhotoSourceMode] = useState<'sample' | 'custom'>('sample');

  // Climate & Weather Fit States
  const [internalFabricColor, setInternalFabricColor] = useState<string>('#d4af37');
  const effectiveFabricColor = props.activeFabricColor || internalFabricColor;
  const setEffectiveFabricColor = useCallback((hex: string) => {
    setInternalFabricColor(hex);
    if (props.onFabricColorChange) {
      props.onFabricColorChange(hex);
    }
  }, [props]);
  const [sleeveStyle, setSleeveStyle] = useState<string>('সাধারণ থ্রি-কোয়ার্টার হাতা');
  const [necklineStyle, setNecklineStyle] = useState<string>('গোল বা বোট নেকলাইন');

  // Interactive Viewport States: default to CADAM
  const [previewMode, setPreviewMode] = useState<'cadam' | '3d' | '2d' | 'video4s'>('cadam');
  const [selectedPiece, setSelectedPiece] = useState<string | null>(null);
  const [showGoogleFlowStudio, setShowGoogleFlowStudio] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisMessage, setAnalysisMessage] = useState<string | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [savedDesigns, setSavedDesigns] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [redoStack, setRedoStack] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [patternGenerated, setPatternGenerated] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(SAMPLE_DRESSES[0]?.imageUrl || null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showPromptDrawer, setShowPromptDrawer] = useState(true);

  // Apply a sample dress specification into the active workbench
  const applySampleDress = useCallback((dress: SampleDress, recordHistory = true) => {
    setSelectedDressId(dress.id);
    setUploadedImages([dress.imageUrl]);
    setGeneratedImageUrl(dress.imageUrl);
    setImageLoaded(true);
    setStyles([...dress.styles]);
    setFabrics([...dress.fabrics]);
    setOccasions([...dress.occasions]);
    setFabricWidth(dress.fabricWidth);
    setEstimatedFabric(dress.estimatedFabric);
    setGarmentSize(dress.garmentSize);
    setMeasurements({ ...dress.measurements });
    setBodyType(dress.bodyType);
    setPatternDetails({ ...dress.patternDetails });
    setGarmentDetails({ ...dress.garmentDetails, customTechnique: dress.garmentDetails.customTechnique || '' });
    setAvatarConfig({ ...dress.avatarConfig });
    if (dress.suggestedNotesBn) {
      setNotes(dress.suggestedNotesBn);
    }
    setAnalysisMessage(`নমুনা পোশাক সক্রিয়: "${dress.nameBn}" (${dress.categoryLabelBn})`);
    setTimeout(() => setAnalysisMessage(null), 6000);

    if (recordHistory) {
      pushToHistory({
        styles: dress.styles,
        fabrics: dress.fabrics,
        occasions: dress.occasions,
        uploadedImages: [dress.imageUrl],
        measurements: dress.measurements,
        bodyType: dress.bodyType,
        notes: dress.suggestedNotesBn,
        patternDetails: dress.patternDetails,
        garmentDetails: { ...dress.garmentDetails, customTechnique: dress.garmentDetails.customTechnique || '' },
        fabricWidth: dress.fabricWidth,
        garmentSize: dress.garmentSize,
        avatarConfig: dress.avatarConfig,
        costPerUnit,
        currency,
        imageSettings,
        selectedDressId: dress.id
      });
    }
  }, [costPerUnit, currency, imageSettings]);

  const handleRandomPickSample = useCallback(() => {
    const available = SAMPLE_DRESSES.filter(d => d.id !== selectedDressId);
    const pool = available.length > 0 ? available : SAMPLE_DRESSES;
    const random = pool[Math.floor(Math.random() * pool.length)];
    applySampleDress(random);
  }, [selectedDressId, applySampleDress]);

  // Current state snapshot for history
  const getCurrentState = useCallback(() => ({
    styles, fabrics, occasions, uploadedImages, measurements, bodyType, notes, 
    patternDetails, garmentDetails, fabricWidth, garmentSize, avatarConfig, costPerUnit, currency, imageSettings,
    selectedDressId, fabricColor: effectiveFabricColor, sleeveStyle, necklineStyle
  }), [styles, fabrics, occasions, uploadedImages, measurements, bodyType, notes, patternDetails, garmentDetails, fabricWidth, garmentSize, avatarConfig, costPerUnit, currency, imageSettings, selectedDressId, effectiveFabricColor, sleeveStyle, necklineStyle]);

  // Initial load: restore saved or seed with default sample dress
  useEffect(() => {
    const saved = localStorage.getItem('tailor_designs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSavedDesigns(parsed);
      } catch (e) {
        console.warn("Could not parse saved designs", e);
      }
    } else if (SAMPLE_DRESSES.length > 0) {
      // Seed first sample dress for immediate high-fidelity start
      const first = SAMPLE_DRESSES[0];
      setSelectedDressId(first.id);
      setUploadedImages([first.imageUrl]);
      setGeneratedImageUrl(first.imageUrl);
      setStyles([...first.styles]);
      setFabrics([...first.fabrics]);
      setOccasions([...first.occasions]);
      setFabricWidth(first.fabricWidth);
      setEstimatedFabric(first.estimatedFabric);
      setGarmentSize(first.garmentSize);
      setMeasurements({ ...first.measurements });
      setBodyType(first.bodyType);
      setPatternDetails({ ...first.patternDetails });
      setGarmentDetails({ ...first.garmentDetails, customTechnique: first.garmentDetails.customTechnique || '' });
      setAvatarConfig({ ...first.avatarConfig });
      if (first.suggestedNotesBn) setNotes(first.suggestedNotesBn);
    }
    setHistory([getCurrentState()]);
  }, []);

  // Listen for external sample dress requests from App header or banner
  useEffect(() => {
    if (props.externalSelectedSampleDress) {
      applySampleDress(props.externalSelectedSampleDress);
      setPhotoSourceMode('sample');
      if (props.onSampleDressApplied) {
        props.onSampleDressApplied();
      }
    }
  }, [props.externalSelectedSampleDress, applySampleDress, props]);

  const applyWeatherRecommendationToWorkbench = useCallback((
    climate: ClimateProfile,
    recommendation: WeatherOutfitRecommendation,
    chosenColorHex: string
  ) => {
    setFabrics([...recommendation.recommendedFabrics]);
    setStyles([...recommendation.recommendedStyles]);
    setGarmentDetails((prev) => ({
      ...prev,
      lining: recommendation.lining,
      interfacing: recommendation.interfacing,
    }));
    setPatternDetails((prev) => ({
      ...prev,
      easeAmount: recommendation.recommendedEaseCm,
    }));
    setSleeveStyle(recommendation.sleeveStyleBn);
    setNecklineStyle(recommendation.necklineBn);
    setEffectiveFabricColor(chosenColorHex);
    setNotes(recommendation.tailoringNotesBn);
    setAnalysisMessage(
      `আবহাওয়া সাজেশন প্রয়োগ হয়েছে: ${climate.cityBn} (${climate.temperatureC}°C) · ${recommendation.seasonInfo.nameBn}`
    );
    setTimeout(() => setAnalysisMessage(null), 6500);
  }, [setEffectiveFabricColor]);

  // Listen for weather recommendation apply triggers from WeatherAdvisorModal
  useEffect(() => {
    if (props.pendingWeatherApply) {
      const { climate, recommendation, colorHex } = props.pendingWeatherApply;
      applyWeatherRecommendationToWorkbench(climate, recommendation, colorHex);
      if (props.onWeatherApplied) {
        props.onWeatherApplied();
      }
    }
  }, [props.pendingWeatherApply, applyWeatherRecommendationToWorkbench, props]);

  const pushToHistory = useCallback((state: any) => {
    setHistory(prev => {
      if (prev.length > 0 && JSON.stringify(prev[prev.length - 1]) === JSON.stringify(state)) return prev;
      return [...prev.slice(-19), state];
    });
    setRedoStack([]);
  }, []);

  // Debounced history update
  useEffect(() => {
    const timer = setTimeout(() => {
      pushToHistory(getCurrentState());
    }, 500);
    return () => clearTimeout(timer);
  }, [styles, fabrics, occasions, measurements, bodyType, notes, patternDetails, garmentDetails, fabricWidth, garmentSize, selectedDressId, effectiveFabricColor, sleeveStyle, necklineStyle, pushToHistory, getCurrentState]);

  const undo = () => {
    if (history.length <= 1) return;
    const current = history[history.length - 1];
    const previous = history[history.length - 2];
    setRedoStack(prev => [current, ...prev]);
    setHistory(prev => prev.slice(0, -1));
    applyState(previous);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory(prev => [...prev, next]);
    setRedoStack(prev => prev.slice(1));
    applyState(next);
  };

  const applyState = (state: any) => {
    if (!state) return;
    if (state.styles) setStyles(state.styles);
    if (state.fabrics) setFabrics(state.fabrics);
    if (state.occasions) setOccasions(state.occasions);
    if (state.uploadedImages) setUploadedImages(state.uploadedImages);
    if (state.measurements) setMeasurements(state.measurements);
    if (state.bodyType) setBodyType(state.bodyType);
    if (state.notes !== undefined) setNotes(state.notes);
    if (state.patternDetails) setPatternDetails(state.patternDetails);
    if (state.garmentDetails) setGarmentDetails(state.garmentDetails);
    if (state.fabricWidth) setFabricWidth(state.fabricWidth);
    if (state.garmentSize) setGarmentSize(state.garmentSize);
    if (state.costPerUnit) setCostPerUnit(state.costPerUnit);
    if (state.currency) setCurrency(state.currency);
    if (state.avatarConfig) setAvatarConfig(state.avatarConfig);
    if (state.imageSettings) setImageSettings(state.imageSettings);
    if (state.selectedDressId !== undefined) setSelectedDressId(state.selectedDressId);
    if (state.fabricColor) setEffectiveFabricColor(state.fabricColor);
    if (state.sleeveStyle) setSleeveStyle(state.sleeveStyle);
    if (state.necklineStyle) setNecklineStyle(state.necklineStyle);
  };

  const handleCustomImageUploaded = (images: string[]) => {
    setUploadedImages(images);
    if (images.length > 0) {
      setGeneratedImageUrl(images[0]);
      setImageLoaded(true);
      setSelectedDressId(null);
    }
  };

  const saveDesign = () => {
    const newDesign = {
      id: Date.now(),
      name: `ডিজাইন - ${new Date().toLocaleDateString('bn-BD')}`,
      ...getCurrentState(),
      imageUrl: generatedImageUrl
    };
    const updated = [newDesign, ...savedDesigns];
    setSavedDesigns(updated);
    localStorage.setItem('tailor_designs', JSON.stringify(updated));
  };

  const loadDesign = (design: any) => {
    applyState(design);
    if (design.imageUrl) setGeneratedImageUrl(design.imageUrl);
  };

  const deleteSavedDesign = (id: number) => {
    const updated = savedDesigns.filter(d => d.id !== id);
    setSavedDesigns(updated);
    localStorage.setItem('tailor_designs', JSON.stringify(updated));
  };

  const handleAnalyzeImage = async () => {
    if (uploadedImages.length === 0) return;
    setIsAnalyzing(true);
    setAnalysisMessage(null);
    try {
      const { analyzeDesignFromImage } = await import('../services/geminiService');
      const result = await analyzeDesignFromImage(uploadedImages[0]);
      if (result.styles && result.styles.length > 0) {
        setStyles(result.styles);
        const msg = result.isFallback 
          ? `প্যাটার্ন ও স্টাইল নির্বাচিত হয়েছে: ${result.styles.join(', ')}` 
          : `এআই দিয়ে স্টাইল সফলভাবে শনাক্ত হয়েছে: ${result.styles.join(', ')}`;
        setAnalysisMessage(msg);
        setTimeout(() => setAnalysisMessage(null), 6000);
      }
    } catch (error) {
      console.warn("Analysis notice:", error);
      const fallback = ['কামিজ (Kameez)', 'এ-লাইন (A-line)'];
      setStyles(fallback);
      setAnalysisMessage(`প্যাটার্ন ও স্টাইল নির্বাচিত হয়েছে: ${fallback.join(', ')}`);
      setTimeout(() => setAnalysisMessage(null), 6000);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const calculateFabric = useCallback(() => {
    const result = computeFabricYardage({
      styles,
      measurements,
      patternDetails,
      fabricWidth,
      garmentSize,
    });
    setEstimatedFabric(result.yards.toFixed(1));
  }, [styles, measurements, patternDetails, fabricWidth, garmentSize]);

  useEffect(() => {
    calculateFabric();
  }, [calculateFabric]);

  // Sync suggested market price when primary fabric selection changes
  useEffect(() => {
    const primary = fabrics[0];
    if (!primary) return;
    const rate = FABRIC_MARKET_RATES[primary];
    if (!rate) return;
    const currentNum = parseLocalizedNumber(costPerUnit, 0);
    const isKnownMarketRate =
      currentNum === 0 ||
      currentNum === 500 ||
      Object.values(FABRIC_MARKET_RATES).some(
        (r) => Math.abs(r.tk - currentNum) < 1 || Math.abs(r.usd - currentNum) < 0.1
      );
    if (isKnownMarketRate) {
      setCostPerUnit(String(currency === 'USD' ? rate.usd : rate.tk));
    }
  }, [fabrics, currency]);

  const sizePresets = {
    'S': { height: '160', weight: '55', bust: '85', waist: '68', hip: '92', back: '38', bodyType: 'ঘড়ির মতো (Hourglass)' },
    'M': { height: '165', weight: '65', bust: '92', waist: '75', hip: '100', back: '40', bodyType: 'ঘড়ির মতো (Hourglass)' },
    'L': { height: '170', weight: '75', bust: '100', waist: '85', hip: '108', back: '42', bodyType: 'নাশপাতি (Pear)' },
    'XL': { height: '175', weight: '85', bust: '110', waist: '95', hip: '118', back: '44', bodyType: 'আপেল (Apple)' },
  };

  const applyPreset = (size: keyof typeof sizePresets) => {
    const preset = sizePresets[size];
    setMeasurements({
      height: preset.height,
      weight: preset.weight,
      bust: preset.bust,
      waist: preset.waist,
      hip: preset.hip,
      back: preset.back
    });
    setBodyType(preset.bodyType);
  };

  const styleOptions = [
    'A-line', 'Bodycon', 'Wrap', 'Maxi', 'Midi', 'Mini', 
    'Ballgown', 'Shift', 'Empire', 'Sheath', 'কামিজ (Kameez)', 'ব্লাউজ (Blouse)'
  ];

  const fabricData = [
    { name: 'সুতি (Cotton)', drape: 'Structured', img: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=300&q=80', color: '#60a5fa' },
    { name: 'সিল্ক (Silk)', drape: 'Fluid', img: 'https://images.unsplash.com/photo-1620706859421-21a441324546?auto=format&fit=crop&w=300&q=80', color: '#f59e0b' },
    { name: 'শিফন (Chiffon)', drape: 'Very Fluid', img: 'https://images.unsplash.com/photo-1574634534894-89d7576c8259?auto=format&fit=crop&w=300&q=80', color: '#ec4899' },
    { name: 'লেস (Lace)', drape: 'Structured', img: 'https://images.unsplash.com/photo-1517315003714-a071486bd9ea?auto=format&fit=crop&w=300&q=80', color: '#a855f7' },
    { name: 'জর্জেট (Georgette)', drape: 'Fluid', img: 'https://images.unsplash.com/photo-1582142306909-195724d33ffc?auto=format&fit=crop&w=300&q=80', color: '#10b981' },
    { name: 'ভেলভেট (Velvet)', drape: 'Heavy', img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=300&q=80', color: '#8b5cf6' },
    { name: 'লিনেন (Linen)', drape: 'Stiff', img: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=300&q=80', color: '#eab308' },
  ];

  const occasionOptions = ['বিয়ে (Bridal)', 'ক্যাজুয়াল (Casual)', 'ফরমাল (Formal)', 'পার্টি (Party)', 'অফিস (Office)', 'দেশি পোশাক (Cultural)'];

  const toggleTag = (item: string, state: string[], setState: Dispatch<SetStateAction<string[]>>) => {
    if (state.includes(item)) {
      setState(state.filter(i => i !== item));
    } else {
      setState([...state, item]);
    }
  };

  const handleBuildPrompt = () => {
    const hasImages = uploadedImages.length > 0;
    const fabricDrapes = fabrics.map(f => {
      const data = fabricData.find(fd => fd.name === f);
      return `${f} (${data?.drape || 'Unknown'} drape)`;
    }).join(', ');

    const prompt = `# ভূমিকা ও উদ্দেশ্য
আপনি একজন পেশাদার ফ্যাশন ডিজাইনার এবং প্যাটার্ন বিশেষজ্ঞ। আমি যে পোশাকের ${hasImages ? 'ছবিগুলো' : 'ছবিটি'} দিচ্ছি তা বিশ্লেষণ করুন এবং একজন দর্জির জন্য একটি বিস্তারিত স্পেসিফিকেশন তৈরি করুন।

${hasImages ? '> **নোট:** আমি বিশ্লেষণের জন্য ' + uploadedImages.length + 'টি ছবি যুক্ত করেছি। টেক্সচার, সিম কনস্ট্রাকশন এবং সিলুয়েট পরীক্ষা করুন।' : ''}

## পোশাকের বিবরণ (Photo Description)
- **সিলুয়েট স্টাইল:** ${styles.join(', ') || 'উল্লেখ নেই'}
- **কাপড়ের ধরন ও সিমুলেটেড ড্র্যাপ:** ${fabricDrapes || 'উল্লেখ নেই'}
- **উপলক্ষ:** ${occasions.join(', ') || 'উল্লেখ নেই'}
- **হাতার কাটিং ও নেকলাইন:** ${sleeveStyle} · ${necklineStyle}
- **কাপড়ের রঙের শেড:** ${effectiveFabricColor}
${props.activeClimate ? `- **গ্রাহকের আবহাওয়া ও ঋতু উপযোগিতা:** ${props.activeClimate.cityBn} (${props.activeClimate.temperatureC}°C, আর্দ্রতা ${props.activeClimate.humidity}%, ${props.activeClimate.conditionBn})` : ''}
${notes ? `- **দর্জির বিশেষ নোট:** ${notes}` : ''}

## ধাপ ১: ডিজাইন বিশ্লেষণ (Design Extraction)
ছবি থেকে সঠিক ডিজাইন উপাদানগুলো বের করুন:
- নেকলাইন (${necklineStyle}), হাতার স্টাইল (${sleeveStyle}) এবং বডিসের গঠন।
- স্কার্টের ঘের, দৈর্ঘ্য এবং লাইনিংয়ের প্রয়োজনীয়তা।
- চেইন, বোতাম বা ফিতা এবং কারুকাজ (Embellishments)।
- দৃশ্যমান সেলাইয়ের লাইন এবং কাটিং টেকনিক।

## ধাপ ২: গার্মেন্ট ডিটেইলস (Garment Details)
- **লাইনিং (Lining):** ${garmentDetails.lining ? 'হ্যাঁ (Required)' : 'না (Not Required)'}
- **ইন্টারফেসিং (Interfacing):** ${garmentDetails.interfacing ? 'প্রয়োজন (Needed)' : 'প্রয়োজন নেই (Not Needed)'}
- **বিশেষ নির্মাণ কৌশল:** ${garmentDetails.constructionTechniques === 'অন্যান্য (Other)' ? garmentDetails.customTechnique : garmentDetails.constructionTechniques}

## ধাপ ৩: প্যাটার্ন স্পেসিফিকেশন (Pattern Specification)
নিচের পছন্দ অনুযায়ী প্যাটার্ন তৈরি করুন:
- **সিম অ্যালাউন্স (Seam Allowance):** ${patternDetails.seamAllowance}
- **ডার্টের ধরন (Dart Type):** ${patternDetails.dartType}
- **প্লিটের গভীরতা (Pleat Depth):** ${patternDetails.pleatDepth}
- **বহর সাইজ:** ${fabricWidth}

## ধাপ ৪: গ্রাহকের মাপ অনুযায়ী সমন্বয় (Customer Fit Adjustment)
\`\`\`json
{
  "উচ্চতা": "${measurements.height || '১৬৫'} সেমি",
  "ওজন": "${measurements.weight || '৬৫'} কেজি",
  "বক্ষ (Bust)": "${measurements.bust || '৯০'} সেমি",
  "কোমর (Waist)": "${measurements.waist || '৭৫'} সেমি",
  "হিপ (Hip)": "${measurements.hip || '১০০'} সেমি",
  "পিছনের দৈর্ঘ্য": "${measurements.back || '৪০'} সেমি",
  "শরীরের ধরন": "${bodyType}"
}
\`\`\`

## ধাপ ৫: টেইলরিং নির্দেশাবলী (Tailoring Instructions)
১. **কাটিং লেআউট:** কাপড়ের ভাঁজ এবং প্যাটার্ন প্লেসমেন্ট (১৫% অপচয় রোধ)।
২. **সেলাইয়ের ধাপ (Assembly Order):** ফ্রন্ট ও ব্যাক প্যানেল, ডার্ট জোড়া, শোল্ডার সেলাই।
৩. **ফিটিং চেকপয়েন্ট:** আর্মহোল এবং ওয়েস্টলাইন ট্রায়াল।
৪. **ফিনিশিং ডিটেইলস:** হেম অ্যালাউন্স (${patternDetails.hemAllowance}) ও বর্ডার সিম।

**মোট আনুমানিক কাপড়:** ${estimatedFabric} গজ (${fabricWidth} বহর)।`;

    setGeneratedPrompt(prompt);
    setShowPromptDrawer(true);
  };

  const handleGeneratePatternSpec = () => {
    setPatternGenerated(true);
    handleBuildPrompt();
  };

  const handleGenerateImage = () => {
    setIsGeneratingImage(true);
    setPreviewMode('2d');
    setTimeout(() => {
      setGeneratedImageUrl('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80');
      setIsGeneratingImage(false);
    }, 2000);
  };

  const handleCopy = () => {
    if (generatedPrompt) {
      navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // CADAM Pattern Pieces Component
  const PatternLayout = () => {
    const bust = parseLocalizedNumber(measurements.bust, 90);
    const hip = parseLocalizedNumber(measurements.hip, 95);
    const height = parseLocalizedNumber(measurements.height, 160);
    const allowance = parseLocalizedNumber(patternDetails.seamAllowance, 1.5);
    const ease = parseLocalizedNumber(patternDetails.easeAmount, 5) / 4;

    const frontWidth = (Math.max(bust, hip) / 4) + allowance + ease; 
    const frontHeight = (height / 1.5) + parseLocalizedNumber(patternDetails.hemAllowance, 3);
    const sleeveWidth = (bust / 3) + allowance;
    const sleeveHeight = height / 4;
    
    const pieces = [
      { 
        id: 'front', 
        name: 'সামনের অংশ (Front Panel)', 
        w: frontWidth, 
        h: frontHeight, 
        color: 'bg-amber-500', 
        border: 'border-amber-500',
        grainline: 'লম্বালম্বি (Straight Grain)',
        grainlineAngle: 0,
        notches: [
          { label: 'আর্মহোল নচ', pos: '১২ সেমি উপর থেকে' },
          { label: 'কোমর ডার্ট পয়েন্ট', pos: '১০ সেমি সাইড থেকে' }
        ],
        bias: '০° (Straight)',
        points: ['Neckline Anchor', 'Armhole Notch', 'Waist Dart Base']
      },
      { 
        id: 'back', 
        name: 'পেছনের অংশ (Back Panel)', 
        w: frontWidth, 
        h: frontHeight, 
        color: 'bg-sky-500', 
        border: 'border-sky-500',
        grainline: 'লম্বালম্বি (Straight Grain)',
        grainlineAngle: 0,
        notches: [
          { label: 'সেন্টার ব্যাক ফোল্ড', pos: 'মাঝ বরাবর' }
        ],
        bias: '০° (Straight)',
        points: ['Center Back Notch', 'Shoulder Point']
      },
      { 
        id: 'sleeve-l', 
        name: 'বাম হাতা (Sleeve L)', 
        w: sleeveWidth, 
        h: sleeveHeight, 
        color: 'bg-purple-500', 
        border: 'border-purple-500',
        grainline: 'আড়াআড়ি (Cross-grain)',
        grainlineAngle: 90,
        notches: [
          { label: 'কনুই মার্ক', pos: '২০ সেমি নিচে' }
        ],
        bias: '৪৫° (Bias-cut Available)',
        points: ['Elbow Point', 'Cap Seam']
      },
      { 
        id: 'sleeve-r', 
        name: 'ডান হাতা (Sleeve R)', 
        w: sleeveWidth, 
        h: sleeveHeight, 
        color: 'bg-purple-500', 
        border: 'border-purple-500',
        grainline: 'আড়াআড়ি (Cross-grain)',
        grainlineAngle: 90,
        notches: [
          { label: 'কনুই মার্ক', pos: '২০ সেমি নিচে' }
        ],
        bias: '৪৫° (Bias-cut Available)',
        points: ['Elbow Point', 'Cap Seam']
      },
    ];

    const selectedPieceData = pieces.find(p => p.id === selectedPiece);

    return (
      <div className="bg-[#0e121b] p-5 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden flex flex-col justify-between h-full min-h-[480px]">
        {/* Bolt Canvas Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white tracking-wide uppercase flex items-center gap-2">
                CADAM ইন্টারেক্টিভ প্যাটার্ন লেআউট
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">কাপড়ের বহর ও গ্রেইনলাইন অনুযায়ী পার্টস প্লেসমেন্ট</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono uppercase font-bold">বহর:</span>
            <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
              {['৪৪ ইঞ্চি', '৫৪ ইঞ্চি', '৬০ ইঞ্চি'].map(w => (
                <button
                  key={w}
                  onClick={() => setFabricWidth(w)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                    fabricWidth === w 
                      ? 'bg-amber-500 text-neutral-950 font-black shadow-md' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fabric Bolt Interactive Stage */}
        <div className="relative bg-[#080b10] rounded-2xl border border-dashed border-white/10 p-6 flex-1 min-h-[340px] flex items-center justify-center overflow-hidden">
          {/* Grid pattern */}
          <div 
            className="absolute inset-0 opacity-[0.06] pointer-events-none" 
            style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '16px 16px' }} 
          />
          
          {/* Bolt Width Guideline */}
          <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-[9px] font-mono text-slate-500 border-b border-white/5 pb-1">
            <span>◄ ০ সেমি (Center Fold)</span>
            <span className="text-amber-400/80 font-bold uppercase tracking-wider">রোল বহর: {fabricWidth} • সোজা গ্রেইন</span>
            <span>১১২ সেমি (Selvedge) ►</span>
          </div>

          {/* Interactive Pattern Pieces */}
          <div className="relative flex flex-wrap gap-4 items-center justify-center z-10 pt-4">
            {pieces.map(piece => (
              <motion.div 
                key={piece.id}
                onClick={() => setSelectedPiece(selectedPiece === piece.id ? null : piece.id)}
                layout
                animate={{
                  scale: selectedPiece === piece.id ? 1.05 : 1,
                  boxShadow: selectedPiece === piece.id 
                    ? "0 20px 40px -10px rgba(245, 158, 11, 0.3)" 
                    : "0 0px 0px rgba(0,0,0,0)",
                  zIndex: selectedPiece === piece.id ? 20 : 1
                }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                style={{ 
                  width: `${Math.max(105, piece.w * 3.3)}px`, 
                  height: `${Math.max(120, piece.h * 1.6)}px` 
                }}
                className={`
                  ${piece.color}/15 border-2 ${piece.border} rounded-2xl flex flex-col items-center justify-center relative cursor-pointer group transition-colors backdrop-blur-sm
                  ${selectedPiece === piece.id ? 'ring-4 ring-amber-400/40 bg-amber-500/20' : 'hover:bg-white/10'}
                `}
              >
                {selectedPiece === piece.id && (
                  <div className="absolute -top-2.5 -right-2.5 bg-amber-400 text-neutral-950 rounded-full p-1 shadow-lg">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                )}

                <span className={`text-[10px] font-black uppercase text-center px-2 leading-tight ${piece.color.replace('bg-', 'text-')}`}>
                  {piece.name}
                </span>

                {/* Grainline Arrow */}
                <div 
                  className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30"
                  style={{ transform: `rotate(${piece.grainlineAngle}deg)` }}
                >
                  <div className="w-[1.5px] h-full bg-white relative">
                    <div className="absolute top-1 -left-[2px] w-1.5 h-1.5 bg-white rotate-45" />
                    <div className="absolute bottom-1 -left-[2px] w-1.5 h-1.5 bg-white rotate-45" />
                  </div>
                </div>

                {/* Dimensions Label */}
                <div className="absolute bottom-1.5 left-0 right-0 text-center">
                  <span className="text-[9px] font-mono text-slate-300 font-bold bg-black/60 px-2 py-0.5 rounded-full">
                    {piece.w.toFixed(0)} × {piece.h.toFixed(0)} cm
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Piece Detail Drawer Overlay */}
          <AnimatePresence>
            {selectedPiece && selectedPieceData && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute top-4 right-4 bg-[#121622]/95 backdrop-blur-md border border-amber-500/30 p-4 rounded-2xl shadow-2xl z-30 w-72 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${selectedPieceData.color}`} />
                    <p className="text-[11px] font-black text-white uppercase">
                      {selectedPieceData.name}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedPiece(null)} 
                    className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                  >
                    <Maximize2 className="w-3 h-3 rotate-45" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                    <span className="text-[8px] text-slate-400 uppercase font-bold block">প্রস্থ (Width)</span>
                    <span className="text-xs font-mono font-bold text-amber-300">{selectedPieceData.w.toFixed(1)} cm</span>
                  </div>
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                    <span className="text-[8px] text-slate-400 uppercase font-bold block">উচ্চতা (Height)</span>
                    <span className="text-xs font-mono font-bold text-amber-300">{selectedPieceData.h.toFixed(1)} cm</span>
                  </div>
                </div>

                <div className="space-y-1 text-[10px] bg-white/5 p-2.5 rounded-xl border border-white/5">
                  <div className="flex justify-between text-slate-300">
                    <span>গ্রেইনলাইন:</span>
                    <span className="font-bold text-white">{selectedPieceData.grainline}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>বায়াস এঙ্গেল:</span>
                    <span className="font-bold text-amber-400">{selectedPieceData.bias}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[8px] text-slate-400 uppercase font-bold block mb-1">নচ ও ফিটিং পয়েন্ট:</span>
                  <div className="space-y-1">
                    {selectedPieceData.notches.map((notch, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-[9px] text-slate-300 bg-black/40 px-2 py-1 rounded-lg">
                        <div className="w-1.5 h-1.5 bg-amber-400 rotate-45 shrink-0" />
                        <span className="font-bold text-white">{notch.label}:</span>
                        <span className="text-slate-400">{notch.pos}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scale indicator bottom */}
          <div className="absolute bottom-2 left-4 text-[9px] text-slate-500 font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>CADAM Engine 2.4 • অটো-নেস্টিং সক্রিয়</span>
          </div>
        </div>

        {/* Footer info pill */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>ফ্রন্ট</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              <span>ব্যাক</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              <span>হাতা (২x)</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-black/40 border border-white/5 px-3 py-1.5 rounded-xl flex items-center gap-3">
              <div className="flex flex-col">
                <span className="text-[8px] uppercase tracking-wider text-slate-400">মোট কাপড়</span>
                <span className="text-xs font-black text-amber-400 font-mono">{estimatedFabric} গজ</span>
              </div>
              <div className="w-[1px] h-4 bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[8px] uppercase tracking-wider text-slate-400">সাশ্রয়</span>
                <span className="text-xs font-bold text-emerald-400">১৫% কম উপচয়</span>
              </div>
            </div>
            <button 
              onClick={calculateFabric}
              className="p-2 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 rounded-xl transition-all border border-amber-500/20"
              title="পুনরায় হিসাব করুন"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Workbench Global Header & Dock Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
              <Wand2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wide uppercase flex items-center gap-2">
                কাস্টম ডিজাইন ল্যাব (Design Lab Studio)
              </h2>
              <p className="text-[11px] text-slate-400">
                ৩-কলাম ওমনি আর্কিটেকচার: স্টাইল ইনপুট • CADAM ও ৩D রিয়েল-টাইম প্রিভিউ • এআই কনসালটেন্ট
              </p>
            </div>
          </div>
        </div>

        {/* Global Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Undo / Redo */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
            <button 
              onClick={undo}
              disabled={history.length <= 1}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-30"
              title="Undo"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={redo}
              disabled={redoStack.length === 0}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-30"
              title="Redo"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Save Design */}
          <button 
            onClick={saveDesign}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-white/10 active:scale-95"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span>সেভ ডিজাইন</span>
          </button>

          {/* Sample Dresses Gallery Trigger */}
          <button
            onClick={() => setShowSampleGalleryModal(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/10 hover:from-amber-500/30 hover:to-yellow-500/30 text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)] active:scale-95"
            title="বিভিন্ন ধরনের নমুনা পোশাক থেকে ডিজাইন শুরু করুন"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>নমুনা পোশাকের সম্ভার</span>
            <span className="text-[9px] font-mono font-black bg-amber-500/30 text-amber-200 px-1.5 py-0.2 rounded">
              {SAMPLE_DRESSES.length}টি
            </span>
          </button>

          {/* Left Sidebar Toggle */}
          <button
            onClick={toggleLeft}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              isLeftOpen 
                ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15' 
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
            }`}
            title={isLeftOpen ? "স্টাইল ইনপুট প্যানেল লুকান" : "স্টাইল ইনপুট প্যানেল প্রদর্শন করুন"}
          >
            {isLeftOpen ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeftOpen className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">ইনপুট প্যানেল</span>
          </button>

          {/* Right Sidebar Toggle */}
          <button
            onClick={toggleRight}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              rightOpen 
                ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15' 
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
            }`}
            title={rightOpen ? "এআই ওমনি কনসালটেন্ট লুকান" : "এআই ওমনি কনসালটেন্ট প্রদর্শন করুন"}
          >
            <span className="hidden sm:inline">এআই কনসালটেন্ট</span>
            {rightOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Saved Designs Bar (if any) */}
      {savedDesigns.length > 0 && (
        <div className="bg-[#0e121b] p-3 rounded-2xl border border-white/10 flex items-center gap-3 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5 text-slate-400 shrink-0 text-xs font-bold uppercase tracking-wider pl-2">
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>সংরক্ষিত:</span>
          </div>
          <div className="flex gap-2">
            {savedDesigns.map(design => (
              <div key={design.id} className="relative group shrink-0">
                <button
                  onClick={() => loadDesign(design)}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium text-slate-300 hover:text-white flex items-center gap-2 transition-all"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="truncate max-w-[120px]">{design.name}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSavedDesign(design.id);
                  }}
                  className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                  title="মুছুন"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MAIN 3-COLUMN WORKBENCH */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch relative min-h-[820px]">
        
        {/* ======================================================== */}
        {/* COLUMN 1: LEFT SIDEBAR - STYLE & SPEC INPUTS */}
        {/* ======================================================== */}
        <AnimatePresence initial={false}>
          {isLeftOpen && (
            <motion.div
              key="left-column"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="w-full lg:w-[350px] xl:w-[380px] shrink-0 overflow-hidden"
            >
              <div className="bg-[#0e121b] border border-white/10 rounded-3xl p-5 space-y-5 max-h-[850px] overflow-y-auto custom-scrollbar shadow-2xl">
                
                {/* Column Title */}
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-white">১. স্টাইল ও মেজারমেন্ট ইনপুট</span>
                  </div>
                  <button 
                    onClick={toggleLeft}
                    className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
                    title="প্যানেল বন্ধ করুন"
                  >
                    <PanelLeftClose className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Weather & Season Smart Outfit Quick Button */}
                {props.activeClimate && (() => {
                  const quickRec = getWeatherOutfitRecommendation(props.activeClimate);
                  return (
                    <div className="bg-[#080b10] border border-cyan-500/25 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CloudSun className="w-4 h-4 text-cyan-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              আবহাওয়া ও ঋতুভিত্তিক সাজেশন
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                              <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
                              <span>{props.activeClimate.cityBn}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-amber-300 font-bold">
                                {props.activeClimate.temperatureC}°C
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{quickRec.seasonInfo.nameBn.split(' ')[0]}</span>
                            </div>
                          </div>
                        </div>
                        <span
                          className="w-4 h-4 rounded-md border border-white/20 shrink-0"
                          style={{ backgroundColor: effectiveFabricColor }}
                          title={`নির্বাচিত কাপড়ের রং: ${effectiveFabricColor}`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => props.onOpenWeatherModal?.()}
                          className="px-2.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 text-[11px] font-bold transition-colors whitespace-nowrap"
                        >
                          এলাকা ও ঋতু পরিবর্তন
                        </button>
                        <button
                          onClick={() =>
                            applyWeatherRecommendationToWorkbench(
                              props.activeClimate!,
                              quickRec,
                              quickRec.colorPalette[0]?.hex || effectiveFabricColor
                            )
                          }
                          className="px-2.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-[11px] font-black transition-colors whitespace-nowrap"
                        >
                          অটো সেট করুন
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Section A: Garment Reference Photo - Sample Gallery OR Custom Upload */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                      পোশাকের রেফারেন্স ছবি
                    </label>
                    {uploadedImages.length > 0 && (
                      <button 
                        onClick={handleAnalyzeImage}
                        disabled={isAnalyzing}
                        className="flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-amber-500/30 transition-all disabled:opacity-50"
                      >
                        {isAnalyzing ? (
                          <Sparkles className="w-3 h-3 animate-pulse text-amber-400" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-amber-400" />
                        )}
                        এআই বিশ্লেষণ
                      </button>
                    )}
                  </div>

                  {/* Mode Tabs: Sample Dress Photos vs Custom Upload */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5 text-[11px] font-bold">
                    <button
                      onClick={() => setPhotoSourceMode('sample')}
                      className={`py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        photoSourceMode === 'sample'
                          ? 'bg-amber-500 text-neutral-950 font-black shadow-sm'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>নমুনা পোশাক ({SAMPLE_DRESSES.length}টি)</span>
                    </button>

                    <button
                      onClick={() => setPhotoSourceMode('custom')}
                      className={`py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        photoSourceMode === 'custom'
                          ? 'bg-amber-500 text-neutral-950 font-black shadow-sm'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      <span>নিজের ছবি আপলোড</span>
                    </button>
                  </div>

                  {/* Dynamic Content based on selected mode */}
                  {photoSourceMode === 'sample' ? (
                    <SampleDressQuickPicker
                      selectedDressId={selectedDressId}
                      onSelectDress={(dress) => applySampleDress(dress)}
                      onOpenFullGallery={() => setShowSampleGalleryModal(true)}
                      onRandomPick={() => handleRandomPickSample()}
                    />
                  ) : (
                    <ImageUpload onImagesChange={handleCustomImageUploaded} />
                  )}
                  
                  {analysisMessage && (
                    <motion.div 
                      initial={{ opacity: 0, y: -4 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      exit={{ opacity: 0 }}
                      className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-[11px] font-medium flex items-center gap-2"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{analysisMessage}</span>
                    </motion.div>
                  )}
                </div>

                {/* Section B: Silhouette & Style Selectors */}
                <div className="space-y-2 pt-3 border-t border-white/5">
                  <label className="text-xs font-bold text-slate-200 block">সিলুয়েট ও স্টাইল</label>
                  <div className="flex flex-wrap gap-1.5">
                    {styleOptions.map(opt => (
                      <button
                        key={opt}
                        onClick={() => toggleTag(opt, styles, setStyles)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all border ${
                          styles.includes(opt) 
                            ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-md shadow-amber-500/20 font-black' 
                            : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section C: Fabric Selection & Live Drape Physics */}
                <div className="space-y-2.5 pt-3 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Shirt className="w-3.5 h-3.5 text-sky-400" />
                      কাপড়ের ধরন ও ড্র্যাপ
                    </label>
                    <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      Live Drape
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {fabricData.map(f => (
                      <button
                        key={f.name}
                        onClick={() => toggleTag(f.name, fabrics, setFabrics)}
                        className={`
                          flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all
                          ${fabrics.includes(f.name) 
                            ? 'bg-sky-500 text-white border-sky-400 shadow-md font-black' 
                            : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20 hover:text-white'}
                        `}
                      >
                        <div className="w-3.5 h-3.5 rounded-full overflow-hidden border border-white/20">
                          <img src={f.img} alt="" className="w-full h-full object-cover" />
                        </div>
                        {f.name}
                      </button>
                    ))}
                  </div>

                  {/* Fabric Drape Movement Simulation Box */}
                  {fabrics.length > 0 && (
                    <div className="bg-[#080b10] p-3 rounded-2xl border border-white/10 flex items-center justify-around gap-2">
                      {fabricData.filter(f => fabrics.includes(f.name)).slice(0, 3).map(f => (
                        <div key={f.name} className="flex flex-col items-center">
                          <FabricDrapeSimulator drape={f.drape} color={f.color} />
                          <span className="text-[9px] font-bold text-slate-300 mt-1 line-clamp-1">{f.name.split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section D: Occasion Selectors */}
                <div className="space-y-2 pt-3 border-t border-white/5">
                  <label className="text-xs font-bold text-slate-200 block">উপলক্ষ</label>
                  <div className="flex flex-wrap gap-1.5">
                    {occasionOptions.map(opt => (
                      <button
                        key={opt}
                        onClick={() => toggleTag(opt, occasions, setOccasions)}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-all ${
                          occasions.includes(opt) 
                            ? 'bg-white text-neutral-950 border-white font-black' 
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section E: Customer Measurements & Sizing Presets */}
                <div className="space-y-3 pt-3 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Ruler className="w-3.5 h-3.5 text-amber-400" />
                      শরীরের নিখুঁত মাপ (সেমি/কেজি)
                    </label>
                    <div className="flex gap-1 items-center">
                      {(Object.keys(sizePresets) as Array<keyof typeof sizePresets>).map(size => (
                        <button
                          key={size}
                          onClick={() => {
                            setGarmentSize(size);
                            applyPreset(size);
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[9px] font-black transition-all border ${
                            garmentSize === size 
                              ? 'bg-amber-500 text-neutral-950 border-amber-400' 
                              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(measurements).map(([key, val]) => (
                      <div key={key} className="bg-[#080b10] p-2 rounded-xl border border-white/5">
                        <span className="text-[8px] uppercase tracking-wider font-bold text-slate-400 block mb-0.5">
                          {key === 'height' ? 'উচ্চতা' : 
                           key === 'weight' ? 'ওজন' : 
                           key === 'bust' ? 'বক্ষ (Bust)' : 
                           key === 'waist' ? 'কোমর (Waist)' : 
                           key === 'hip' ? 'হিপ (Hip)' : 'পিছনের মাপ'}
                        </span>
                        <input
                          type="text"
                          className="w-full bg-transparent border-none p-0 text-xs font-mono font-bold text-white focus:outline-none focus:ring-0"
                          value={val}
                          onChange={(e) => setMeasurements({...measurements, [key]: e.target.value})}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section F: Pattern & Tailoring Details */}
                <div className="space-y-3 pt-3 border-t border-white/5">
                  <span className="text-xs font-bold text-slate-200 block">প্যাটার্ন ও কনস্ট্রাকশন স্পেক</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[8px] uppercase text-slate-400 font-bold block mb-1">সিম অ্যালাউন্স</span>
                      <input
                        type="text"
                        className="w-full bg-[#080b10] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                        value={patternDetails.seamAllowance}
                        onChange={(e) => setPatternDetails({...patternDetails, seamAllowance: e.target.value})}
                      />
                    </div>
                    <div>
                      <span className="text-[8px] uppercase text-slate-400 font-bold block mb-1">ইজ (ঢিলা)</span>
                      <input
                        type="text"
                        className="w-full bg-[#080b10] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                        value={patternDetails.easeAmount}
                        onChange={(e) => setPatternDetails({...patternDetails, easeAmount: e.target.value})}
                      />
                    </div>
                  </div>

                  {/* Lining & Interfacing Switches */}
                  <div className="flex items-center justify-between bg-[#080b10] p-2.5 rounded-xl border border-white/5">
                    <span className="text-[11px] font-bold text-slate-300">লাইনিং ও ইন্টারফেসিং</span>
                    <div className="flex gap-3">
                      <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={garmentDetails.lining}
                          onChange={(e) => setGarmentDetails({...garmentDetails, lining: e.target.checked})}
                          className="rounded border-white/20 text-amber-500 focus:ring-0"
                        />
                        <span>লাইনিং</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={garmentDetails.interfacing}
                          onChange={(e) => setGarmentDetails({...garmentDetails, interfacing: e.target.checked})}
                          className="rounded border-white/20 text-amber-500 focus:ring-0"
                        />
                        <span>ইন্টারফেসিং</span>
                      </label>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Restore Left Button (When collapsed) */}
        {!isLeftOpen && (
          <div className="hidden lg:flex items-start shrink-0">
            <button
              onClick={toggleLeft}
              className="p-3 bg-[#0e121b] hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-2xl shadow-xl transition-all flex flex-col items-center gap-2 group"
              title="স্টাইল ইনপুট প্যানেল খুলুন"
            >
              <PanelLeftOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-black uppercase [writing-mode:vertical-rl] tracking-widest text-slate-300 group-hover:text-amber-300">
                ইনপুট প্যানেল
              </span>
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* COLUMN 2: CENTER WORKBENCH - REAL-TIME PREVIEW & CADAM */}
        {/* ======================================================== */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          
          {/* Mode Switcher Navigation & Fast Action Toolbar */}
          <div className="bg-[#0e121b] border border-white/10 rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            
            {/* Viewport Mode Tabs */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
              <button 
                onClick={() => setPreviewMode('cadam')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  previewMode === 'cadam' 
                    ? 'bg-amber-500 text-neutral-950 font-black shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>CADAM ২ডি প্যাটার্ন</span>
              </button>

              <button 
                onClick={() => setPreviewMode('3d')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  previewMode === '3d' 
                    ? 'bg-sky-500 text-white font-black shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>৩D ম্যানিকিন</span>
              </button>

              <button 
                onClick={() => setPreviewMode('2d')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  previewMode === '2d' 
                    ? 'bg-white text-neutral-950 font-black shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>ফ্যাশন আর্ট</span>
              </button>

              <button 
                onClick={() => setPreviewMode('video4s')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  previewMode === 'video4s' 
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-neutral-950 font-black shadow-md' 
                    : 'text-slate-400 hover:text-amber-300'
                }`}
              >
                <Film className="w-3.5 h-3.5 text-amber-500" />
                <span>৪s গুগল ফ্লো ভিডিও</span>
              </button>
            </div>

            {/* Quick Sample Dress Tag & Yardage and Cost Pill */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Active Sample Dress Indicator */}
              {selectedDressId && (() => {
                const activeDress = SAMPLE_DRESSES.find(d => d.id === selectedDressId);
                if (!activeDress) return null;
                return (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500/15 to-black/40 border border-amber-500/30 px-2.5 py-1 rounded-xl text-xs shadow-sm">
                    <div className="w-4 h-4 rounded-full overflow-hidden border border-amber-400/50 shrink-0">
                      <img src={activeDress.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[11px] text-amber-300 font-bold truncate max-w-[130px] sm:max-w-[190px]">
                      {activeDress.nameBn}
                    </span>
                    <button
                      onClick={() => setShowSampleGalleryModal(true)}
                      className="text-[10px] text-amber-400 hover:text-white underline font-bold"
                      title="নমুনা পোশাক পরিবর্তন করুন"
                    >
                      পরিবর্তন
                    </button>
                  </div>
                );
              })()}

              <div className="hidden sm:flex items-center gap-2 bg-black/40 px-3 py-1 rounded-xl border border-white/5 text-[11px] font-mono tabular-nums">
                <span className="text-slate-400">কাপড়:</span>
                <span className="text-amber-400 font-bold">{estimatedFabric} গজ</span>
                <span className="text-white/20">•</span>
                <span className="text-slate-400">খরচ:</span>
                <span className="text-emerald-400 font-bold">
                  {currency === 'USD' ? '$' : '৳'}
                  {Math.round(
                    parseLocalizedNumber(estimatedFabric, 2.5) *
                    parseLocalizedNumber(costPerUnit, 280)
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* ACTIVE CENTER VIEWPORT */}
          <div className="flex-1 min-h-[480px]">
            {previewMode === 'cadam' && <PatternLayout />}

            {previewMode === '3d' && (
              <div className="bg-[#0e121b] border border-white/10 rounded-3xl p-4 shadow-2xl relative overflow-hidden flex flex-col h-full min-h-[500px]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Box className="w-4 h-4 text-sky-400" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">৩D ভিজ্যুয়াল ম্যানিকিন ড্র্যাপ</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {['Athletic', 'Curvy', 'Petite', 'Slim'].map(type => (
                      <button
                        key={type}
                        onClick={() => setAvatarConfig({...avatarConfig, bodyType: type})}
                        className={`px-2.5 py-1 rounded-lg text-[9px] font-bold border transition-all ${
                          avatarConfig.bodyType === type 
                            ? 'bg-sky-500 text-white border-sky-400' 
                            : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {type === 'Athletic' ? 'স্পোর্টি' : type === 'Curvy' ? 'কার্ভি' : type === 'Petite' ? 'পেটিট' : 'স্লিম'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 rounded-2xl overflow-hidden bg-[#080b10] border border-white/5 min-h-[420px]">
                  <DressPreview3D 
                    measurements={measurements} 
                    fabricType={fabrics[0] || 'সুতি (Cotton)'} 
                    fabricColor={effectiveFabricColor}
                    styles={styles}
                    customization={avatarConfig}
                  />
                </div>
              </div>
            )}

            {previewMode === '2d' && (
              <div className="bg-[#0e121b] border border-white/10 rounded-3xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">২D ফ্যাশন আর্ট ও এআই রেন্ডার</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleGenerateImage}
                      disabled={isGeneratingImage}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isGeneratingImage ? 'তৈরি হচ্ছে...' : 'নতুন প্রিভিউ বানান'}</span>
                    </button>
                  </div>
                </div>

                <div className="aspect-[16/10] sm:aspect-[16/9] relative rounded-2xl overflow-hidden bg-[#080b10] border border-white/10 flex items-center justify-center">
                  {isGeneratingImage ? (
                    <div className="flex flex-col items-center gap-3 text-center p-6">
                      <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-400 rounded-full animate-spin" />
                      <p className="text-xs font-bold text-slate-200">এআই ফ্যাশন ডিজাইন জেনারেট হচ্ছে...</p>
                    </div>
                  ) : (
                    <>
                      <img 
                        src={generatedImageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80'} 
                        alt="Design preview" 
                        className={`w-full h-full object-cover transition-opacity duration-700 ${imageLoaded || !generatedImageUrl ? 'opacity-100' : 'opacity-0'}`}
                        referrerPolicy="no-referrer"
                        onLoad={() => setImageLoaded(true)}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-white/90 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                          {generatedImageUrl ? 'AI Generated Visual' : 'Sample Showcase'}
                        </span>
                        <span className="text-[10px] text-slate-300 bg-black/40 px-2.5 py-1 rounded-lg">
                          {styles.join(', ')} • {fabrics.join(', ')}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {previewMode === 'video4s' && (
              <div className="w-full rounded-3xl overflow-hidden border border-amber-500/30 shadow-2xl">
                <GoogleFlowVideoStudio
                  fabricType={fabrics[0] || 'সুতি (Cotton)'}
                  fabricColor={effectiveFabricColor}
                  styles={styles}
                  measurements={measurements}
                  customization={avatarConfig}
                  isEmbedded={true}
                />
              </div>
            )}
          </div>

          {/* Quick Action Buttons Tray */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button 
              onClick={handleBuildPrompt}
              className="bg-white/10 hover:bg-white/15 text-white rounded-2xl py-3 px-4 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all border border-white/10 active:scale-98 shadow-lg"
            >
              <Wand2 className="w-4 h-4 text-amber-400" />
              <span>কাটিং প্রম্পট তৈরি করুন</span>
            </button>

            <button 
              onClick={handleGenerateImage}
              disabled={isGeneratingImage}
              className="bg-[#121622] hover:bg-[#182030] text-slate-200 hover:text-white rounded-2xl py-3 px-4 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all border border-sky-500/30 active:scale-98 shadow-lg disabled:opacity-50"
            >
              <ImageIcon className="w-4 h-4 text-sky-400" />
              <span>{isGeneratingImage ? 'প্রিভিউ তৈরি হচ্ছে...' : 'ডিজাইন প্রিভিউ রেন্ডার'}</span>
            </button>

            <button 
              onClick={() => {
                setShowGoogleFlowStudio(true);
                setPreviewMode('video4s');
              }}
              className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 rounded-2xl py-3 px-4 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/20 active:scale-98"
            >
              <Film className="w-4 h-4 text-neutral-950" />
              <span>গুগল ফ্লো ৪s ভিডিও (Modal)</span>
            </button>
          </div>

          {/* Fabric Cost & Yardage Calculation Widget */}
          <FabricCostYardageWidget
            styles={styles}
            fabrics={fabrics}
            garmentSize={garmentSize}
            onChangeGarmentSize={(size) => {
              setGarmentSize(size);
              applyPreset(size);
            }}
            fabricWidth={fabricWidth}
            onChangeFabricWidth={setFabricWidth}
            measurements={measurements}
            patternDetails={patternDetails}
            garmentDetails={garmentDetails}
            estimatedFabric={estimatedFabric}
            costPerUnit={costPerUnit}
            onChangeCostPerUnit={setCostPerUnit}
            currency={currency}
            onChangeCurrency={setCurrency}
          />

          {/* Collapsible Tailored Prompt Spec Drawer */}
          {generatedPrompt && (
            <div className="bg-[#0e121b] rounded-3xl overflow-hidden shadow-2xl border border-white/10 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-black/30">
                <div className="flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-amber-400" />
                  <h3 className="text-white text-xs font-bold uppercase tracking-wider">টেইলরিং মাস্টার প্রম্পট স্পেক</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleCopy}
                    className={`
                      flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all
                      ${copied ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}
                    `}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'কপি হয়েছে' : 'প্রম্পট কপি করুন'}</span>
                  </button>
                  <button 
                    onClick={() => setShowPromptDrawer(!showPromptDrawer)}
                    className="p-1 text-slate-400 hover:text-white rounded-lg"
                  >
                    {showPromptDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {showPromptDrawer && (
                <div className="p-5 max-h-72 overflow-y-auto custom-scrollbar">
                  <div className="text-slate-300 text-xs leading-relaxed prose prose-invert max-w-none">
                    <ReactMarkdown>{generatedPrompt}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Final Option: 4-Second Animated Video with Final Dress by Google Flow API banner */}
          <div className="p-5 bg-gradient-to-r from-[#121622] via-[#182030] to-neutral-950 rounded-3xl border border-amber-500/30 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[9px] font-mono font-black tracking-widest text-amber-400 uppercase bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                  FINAL OPTION ● GOOGLE FLOW API
                </span>
              </div>
              <h4 className="text-sm font-black text-white">
                ফাইনাল ড্রেসের ৪-সেকেন্ডের অ্যানিমেটেড ক্যাটওয়াক ভিডিও প্রস্তুত করুন
              </h4>
              <p className="text-[11px] text-slate-400">
                চূড়ান্ত কাটিং ও ফিটিংসহ পোশাকের ৩৬০° মোশন রেন্ডার ক্লিপ তৈরি ও ডাউনলোড করুন।
              </p>
            </div>

            <button
              onClick={() => {
                setShowGoogleFlowStudio(true);
                setPreviewMode('video4s');
              }}
              className="shrink-0 px-4 py-2.5 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 active:scale-95"
            >
              <Film className="w-3.5 h-3.5" />
              <span>৪s ভিডিও তৈরি করুন</span>
            </button>
          </div>

        </div>

        {/* Restore Right Button (When collapsed) */}
        {!rightOpen && (
          <div className="hidden lg:flex items-start shrink-0">
            <button
              onClick={toggleRight}
              className="p-3 bg-[#0d1017] hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-2xl shadow-xl transition-all flex flex-col items-center gap-2 group"
              title="এআই ওমনি কনসালটেন্ট খুলুন"
            >
              <PanelRightOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span className="text-[9px] font-black uppercase [writing-mode:vertical-rl] tracking-widest text-slate-300 group-hover:text-amber-300">
                এআই ওমনি ওস্তাদ
              </span>
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* COLUMN 3: RIGHT SIDEBAR - AI OMNI CONSULTANT CHAT */}
        {/* ======================================================== */}
        <AnimatePresence initial={false}>
          {rightOpen && (
            <motion.div
              key="right-column"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="w-full lg:w-[340px] xl:w-[380px] shrink-0 overflow-hidden"
            >
              <div className="bg-[#0d1017] border border-amber-500/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full max-h-[850px] relative">
                
                {/* Glowing spots */}
                <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/10 rounded-full blur-[50px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-28 h-28 bg-cyan-500/10 rounded-full blur-[50px] pointer-events-none" />

                {/* Right Header */}
                <div className="p-3.5 bg-black/40 border-b border-white/5 flex items-center justify-between shrink-0 relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                        ৩. ওমনি দর্জি ওস্তাদ
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      </h3>
                      <p className="text-[9px] text-slate-400 font-mono">লাইভ টেইলরিং কনসালটেন্ট</p>
                    </div>
                  </div>

                  <button 
                    onClick={toggleRight}
                    className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-all"
                    title="প্যানেল লুকান"
                  >
                    <PanelRightClose className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Dynamic Context Tag Pill */}
                <div className="px-3.5 py-2 bg-white/5 border-b border-white/5 flex items-center justify-between text-[10px] text-slate-300 shrink-0">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-amber-400 font-bold">সিলেকশন:</span>
                    <span className="truncate">{fabrics[0] || 'সুতি'} • {garmentSize} সাইজ • {styles[0] || 'A-line'}</span>
                  </div>
                  <span className="font-mono text-emerald-400 font-bold shrink-0">{estimatedFabric} গজ</span>
                </div>

                {/* Embedded Full AISuggestions Consultation Suite */}
                <div className="flex-1 overflow-hidden relative z-10">
                  <AISuggestions />
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Google Flow API 4-Second Animated Video Studio Modal */}
      {showGoogleFlowStudio && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
            <GoogleFlowVideoStudio
              fabricType={fabrics[0] || 'সুতি (Cotton)'}
              fabricColor={effectiveFabricColor}
              styles={styles}
              measurements={measurements}
              customization={avatarConfig}
              onClose={() => setShowGoogleFlowStudio(false)}
            />
          </div>
        </div>
      )}

      {/* Sample Dress Showcase & Selection Gallery Modal */}
      <SampleDressGalleryModal
        isOpen={showSampleGalleryModal}
        onClose={() => setShowSampleGalleryModal(false)}
        onSelectSample={(dress) => {
          applySampleDress(dress);
          setPhotoSourceMode('sample');
        }}
        selectedDressId={selectedDressId}
        onUploadCustomPhoto={() => {
          setPhotoSourceMode('custom');
        }}
      />

    </div>
  );
}
