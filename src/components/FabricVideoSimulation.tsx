import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Wind, 
  Sparkles, 
  Download, 
  Sliders, 
  Tv, 
  Copy, 
  Check, 
  Bot, 
  Gauge, 
  RefreshCw,
  Video
} from 'lucide-react';

interface FabricVideoSimulationProps {
  fabricType: string;
  fabricColor: string;
  styles: string[];
  measurements: {
    height: string;
    weight: string;
    bust: string;
    waist: string;
    hip: string;
    back: string;
  };
}

interface PhysicsConfig {
  windSpeed: number;
  weight: number;
  elasticity: number;
  gravity: number;
  shine: number;
}

export default function FabricVideoSimulation({ 
  fabricType, 
  fabricColor, 
  styles, 
  measurements 
}: FabricVideoSimulationProps) {
  // Simulator configurations based on fabric
  const [physics, setPhysics] = useState<PhysicsConfig>({
    windSpeed: 40,
    weight: 30,
    elasticity: 70,
    gravity: 9.8,
    shine: 80
  });

  const [simulationType, setSimulationType] = useState<'fabric' | 'model'>('fabric');
  const [modelTheme, setModelTheme] = useState<'cyber' | 'heritage' | 'atelier'>('cyber');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [renderStep, setRenderStep] = useState<string>('');
  const [videoGenerated, setVideoGenerated] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  // Set initial physics based on fabricType
  useEffect(() => {
    if (fabricType.includes('Silk')) {
      setPhysics({ windSpeed: 45, weight: 15, elasticity: 90, gravity: 9.8, shine: 95 });
    } else if (fabricType.includes('Cotton')) {
      setPhysics({ windSpeed: 30, weight: 45, elasticity: 40, gravity: 9.8, shine: 20 });
    } else if (fabricType.includes('Velvet')) {
      setPhysics({ windSpeed: 15, weight: 80, elasticity: 30, gravity: 12.0, shine: 65 });
    } else if (fabricType.includes('Chiffon')) {
      setPhysics({ windSpeed: 60, weight: 10, elasticity: 95, gravity: 8.5, shine: 40 });
    } else {
      setPhysics({ windSpeed: 35, weight: 35, elasticity: 55, gravity: 9.8, shine: 50 });
    }
  }, [fabricType]);

  // Cloth rendering simulation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 600;
      canvas.height = 360;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Grid coordinates
    const columns = 20;
    const rows = 15;
    const spacingX = canvas.width / (columns - 1);
    const spacingY = 240 / (rows - 1);

    const render = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Physics variables
      const wind = physics.windSpeed / 100;
      const speed = isPlaying ? 0.05 + (wind * 0.08) : 0;
      if (isPlaying) {
        timeRef.current += speed;
      }
      const t = timeRef.current;

      // Background mesh & theme scenery grids
      if (modelTheme === 'cyber') {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.04)';
        ctx.fillStyle = 'rgba(6, 182, 212, 0.01)';
      } else if (modelTheme === 'heritage') {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.04)';
        ctx.fillStyle = 'rgba(245, 158, 11, 0.01)';
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.005)';
      }
      
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let j = 0; j < canvas.height; j += 30) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
      }

      // Draw Walk Stage Horizon/Laser lines in deep runway view
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 310);
      ctx.lineTo(canvas.width, 310);
      ctx.stroke();

      if (simulationType === 'model') {
        // Mode: Elegant Walking Fashion Model simulation
        const walkFreq = t * 1.6;
        const walkCycle = Math.sin(walkFreq);
        const walkCyclePhase = Math.cos(walkFreq);

        // Core joint nodes translated relative to canvas center
        const centerX = canvas.width / 2;
        const headY = 75 + Math.abs(walkCycle) * 3;
        const chestX = centerX + walkCycle * 5;
        const chestY = 115 + Math.abs(walkCycle) * 2;
        const waistX = centerX + walkCycle * 3;
        const waistY = 175 + Math.abs(walkCycle) * 1;
        const hipX = centerX - walkCycle * 2;
        const hipY = 220;

        // Limbs coordinates for walk mechanics
        const leftLegX = hipX - 15 + walkCycle * 25;
        const leftLegY = 270 + Math.max(0, walkCyclePhase) * 10;
        const leftAnkleX = leftLegX + walkCycle * 10;
        const leftAnkleY = 320 + Math.max(0, walkCycle) * 8;

        const rightLegX = hipX + 15 - walkCycle * 25;
        const rightLegY = 270 + Math.max(0, -walkCyclePhase) * 10;
        const rightAnkleX = rightLegX - walkCycle * 10;
        const rightAnkleY = 320 + Math.max(0, -walkCycle) * 8;

        // Draw Stylized Cyber-Mannequin/Model Structure
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 2;
        
        // Head Oval
        ctx.fillStyle = 'rgba(245, 158, 11, 0.05)';
        ctx.beginPath();
        ctx.arc(centerX + walkCycle * 2, headY, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Model Spine / Bones
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        ctx.moveTo(centerX + walkCycle * 2, headY + 18);
        ctx.lineTo(chestX, chestY); // Neck to Chest
        ctx.lineTo(waistX, waistY); // Chest to Waist
        ctx.lineTo(hipX, hipY);     // Waist to Hip
        ctx.stroke();

        // Shoulders line
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.2)';
        ctx.beginPath();
        ctx.moveTo(chestX - 25, chestY);
        ctx.lineTo(chestX + 25, chestY);
        ctx.stroke();

        // Leg joints & feet
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.18)';
        ctx.beginPath();
        // Left Leg
        ctx.moveTo(hipX - 12, hipY);
        ctx.lineTo(leftLegX, leftLegY);
        ctx.lineTo(leftAnkleX, leftAnkleY);
        // Right Leg
        ctx.moveTo(hipX + 12, hipY);
        ctx.lineTo(rightLegX, rightLegY);
        ctx.lineTo(rightAnkleX, rightAnkleY);
        ctx.stroke();

        // Overlay Interactive Dress Mesh covering the walking model
        const points: { x: number; y: number; z: number }[][] = [];
        for (let r = 0; r < rows; r++) {
          points[r] = [];
          const progressY = r / (rows - 1);
          
          // Warp the mesh to mimic garments fitting the chest, narrowing waist, flare hips
          let bodyX = centerX;
          let bodyY = headY + 35 + progressY * 180;
          let dressWidth = 40;

          if (progressY < 0.2) { // Chest area
            bodyX = chestX;
            bodyY = chestY + (progressY / 0.2) * 40;
            dressWidth = 32 + (parseFloat(measurements.bust) - 80) * 0.12;
          } else if (progressY < 0.5) { // Waist area
            const factor = (progressY - 0.2) / 0.3;
            bodyX = chestX + (waistX - chestX) * factor;
            bodyY = chestY + 40 + factor * 45;
            dressWidth = 22 + (parseFloat(measurements.waist) - 60) * 0.12;
          } else { // Hip and Flaring Gown skirt area
            const factor = (progressY - 0.5) / 0.5;
            bodyX = waistX + (hipX - waistX) * factor;
            bodyY = waistY + factor * 125;
            dressWidth = 26 + (parseFloat(measurements.hip) - 80) * 0.15 + factor * 70; // Flaring design
          }

          for (let c = 0; c < columns; c++) {
            const progressX = c / (columns - 1);
            // Dynamic sway of the dress hem due to walk motion & wind
            const swayAmplitude = progressY * 26 * wind;
            const windSway = Math.sin(progressX * 6 + walkFreq + progressY * 2) * swayAmplitude;
            const walkSway = Math.cos(walkFreq + progressY * 3) * progressY * 18;

            const finalX = bodyX - dressWidth / 2 + progressX * dressWidth + windSway + walkSway;
            const finalY = bodyY + Math.sin(progressX * Math.PI) * 4 * progressY;
            const finalZ = Math.sin(progressX * 5 + t) * 8 * progressY;

            points[r].push({ x: finalX, y: finalY, z: finalZ });
          }
        }

        // Render premium drapes over walking model
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < columns - 1; c++) {
            const p1 = points[r][c];
            const p2 = points[r][c + 1];
            const p3 = points[r + 1][c + 1];
            const p4 = points[r + 1][c];

            const slope = (p2.y - p1.y) + (p4.y - p1.y);
            const lighting = Math.max(0.18, Math.min(1.0, 0.55 + (slope * 0.02) + (p1.z * 0.04)));
            
            ctx.fillStyle = getFabricGradient(fabricColor, lighting, p1.y);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.lineTo(p3.x, p3.y);
            ctx.lineTo(p4.x, p4.y);
            ctx.closePath();
            ctx.fill();

            // Refined mesh grid lines for high-tech aesthetic
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.02 + (1 - lighting) * 0.03})`;
            ctx.stroke();
          }
        }

        // Draw shadow of model feet landing
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(leftAnkleX, 324, 15, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(rightAnkleX, 324, 15, 4, 0, 0, Math.PI * 2);
        ctx.fill();

      } else {
        // Mode: Original Fabric Drapery simulation
        const points: { x: number; y: number; z: number }[][] = [];
        const topOffset = 40;

        for (let r = 0; r < rows; r++) {
          points[r] = [];
          const progressY = r / (rows - 1);
          const hangDampening = Math.sin(progressY * Math.PI / 2); // Pin at top, loose at bottom

          for (let c = 0; c < columns; c++) {
            const progressX = c / (columns - 1);
            const baseX = c * spacingX;
            const baseY = topOffset + r * spacingY + (1 - hangDampening) * 10;

            const s1 = Math.sin(progressX * 6 + t * 2) * 16 * hangDampening * wind;
            const s2 = Math.cos(progressY * 4 - t * 1.5) * 8 * hangDampening * (physics.elasticity / 100);
            const weightSag = progressY * (physics.weight * 0.4);

            const finalX = baseX + Math.sin(progressY * 3 + t) * 4 * hangDampening * wind;
            const finalY = baseY + s1 + s2 + weightSag;
            const finalZ = Math.sin(progressX * 4 + progressY * 3 + t) * 10 * hangDampening;

            points[r].push({ x: finalX, y: finalY, z: finalZ });
          }
        }

        // Render fabric polygons
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < columns - 1; c++) {
            const p1 = points[r][c];
            const p2 = points[r][c + 1];
            const p3 = points[r + 1][c + 1];
            const p4 = points[r + 1][c];

            const slope = (p2.y - p1.y) + (p4.y - p1.y);
            const lighting = Math.max(0.2, Math.min(1.0, 0.6 + (slope * 0.02) + (p1.z * 0.03)));
            
            ctx.fillStyle = getFabricGradient(fabricColor, lighting, p1.y);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.lineTo(p3.x, p3.y);
            ctx.lineTo(p4.x, p4.y);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = `rgba(255, 255, 255, ${0.03 + (1 - lighting) * 0.04})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }

        // Golden seam boundaries
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let c = 0; c < columns; c++) {
          const p = points[rows - 1][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Wind Vector Overlay
      if (physics.windSpeed > 10) {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
        ctx.lineWidth = 1.5;
        const arrowY = 180;
        const arrowLength = physics.windSpeed * 0.8;
        ctx.beginPath();
        ctx.moveTo(30, arrowY);
        ctx.lineTo(30 + arrowLength, arrowY);
        ctx.moveTo(30 + arrowLength - 8, arrowY - 4);
        ctx.lineTo(30 + arrowLength, arrowY);
        ctx.lineTo(30 + arrowLength - 8, arrowY + 4);
        ctx.stroke();

        ctx.fillStyle = 'rgba(6, 182, 212, 0.6)';
        ctx.font = 'bold 8px Courier New';
        ctx.fillText(`WIND: ${physics.windSpeed} KM/H`, 30, arrowY - 10);
      }

      // High-End HUD overlay
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '8px monospace';
      ctx.fillText(`FLOW VECTOR RUNWAY MODE: ${simulationType === 'model' ? 'MODEL WEARING APPAREL' : 'DRAPE MESH'}`, 20, 25);
      ctx.fillText(`PHYSICS TIME RECUR: ${t.toFixed(2)}`, 20, 340);
      ctx.fillText(`BODY HEIGHT REF: ${measurements.height}CM`, canvas.width - 150, 25);
      ctx.fillText(`STAGE ACCENT: ${modelTheme.toUpperCase()}`, canvas.width - 150, 340);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [physics, isPlaying, fabricColor, fabricType, simulationType, modelTheme, measurements]);

  // Generate customized color code depending on brightness levels
  const getFabricGradient = (colorHex: string, lighting: number, y: number) => {
    // Basic hex parsing
    const hex = colorHex.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16) || 20;
    const g = parseInt(hex.substring(2, 4), 16) || 20;
    const b = parseInt(hex.substring(4, 6), 16) || 20;

    // Apply scaling and specular reflection shine
    const shineFactor = physics.shine / 100;
    const spec = Math.pow(lighting, 4) * 80 * shineFactor;

    const rFinal = Math.min(255, Math.max(0, Math.floor(r * lighting + spec)));
    const gFinal = Math.min(255, Math.max(0, Math.floor(g * lighting + spec)));
    const bFinal = Math.min(255, Math.max(0, Math.floor(b * lighting + spec)));

    // Return a translucent shadow effect to highlight the depths
    return `rgba(${rFinal}, ${gFinal}, ${bFinal}, 0.95)`;
  };

  // Generate dynamic Sora/Midjourney cinematic fashion AI video script
  const getSceneryDescription = () => {
    if (modelTheme === 'cyber') return 'a high-tech cyber-lounge with blue neon grid lights and floating holographic CAD projection overlays';
    if (modelTheme === 'heritage') return 'a beautiful courtyard of traditional Lalbagh Fort in Dhaka with golden afternoon sunlight, historic terracotta brick archways, Jamdani looms';
    return 'a sleek minimalist Parisian fashion atelier studio with white concrete architecture and soft organic studio shadows';
  };

  const generatedAiVideoPrompt = simulationType === 'model'
    ? `A professional elegant South Asian female runway fashion model confidently walking on an ambient stage located in ${getSceneryDescription()}, wearing a custom-tailored luxurious ${getFabricName(fabricType)} dress styled in gorgeous ${fabricColor} color theme. Flawless 3D clothing render showing realistic physical swaying, cascading velvet drapes and flowing silk folds reacting smoothly to her confidence stride. Cinematic slow-motion camera pan-in tracking her walk, loop seamless video, 8K ultra-realistic digital fashion portfolio showcase, haute couture. Body Spec: Height: ${measurements.height}cm, Chest/Bust: ${measurements.bust}cm, Waist: ${measurements.waist}cm.`
    : `A ultra-realistic cinematic 3D fashion simulation showcase, premium ${getFabricName(fabricType)} fabric in gorgeous ${fabricColor} color. Waving and cascading elegantly in wind, draping over a mannequin model with clean studio lighting, 3D clothing render, flawless velvet folds and silk fabric flow physics, loop seamless video, 8K, photorealistic, cinematic camera panning. Spec: Styles: ${styles.join(', ')}. Height: ${measurements.height}cm.`;

  const copyPromptToClipboard = () => {
    navigator.clipboard.writeText(generatedAiVideoPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const askGeminiAboutVideo = () => {
    const contextType = simulationType === 'model' ? 'মডেল পরিহিত ভিডিও এবং পরিধাণ বিন্যাস' : 'শুধু ফ্যাব্রিক সুতার ভাঁজ';
    const query = `আমি '${fabricType}' কাপড়ের ভিডিও সিমুলেশন মোড '${contextType}' সম্পর্কে বিস্তারিত জানতে চাই। মডেল ব্যাকগ্রাউন্ড থিম ${modelTheme} এবং শরীরের মাপ: উচ্চতা ${measurements.height}সেমি, কোমর ${measurements.waist}সেমি, বস্ট ${measurements.bust}সেমি। কাস্টম কনফিগারেশন: বাতাসের গতি=${physics.windSpeed} km/h, কাপড়ের ঘনত্ব=${physics.weight}g/m², চমৎকার ড্র্যাপিং ইলাস্টিসিটি=${physics.elasticity}% ভিত্তিক সাশ্রয়ী প্যাটার্ন ও মডেলকে পরিয়ে জেনারেট করার সরাবা মিডজার্নি অপটিমাইজেশন ফর্মুলা বুঝিয়ে বলো।`;
    
    // Dispatch custom event to trigger AI suggestions sidebar thread
    const event = new CustomEvent('gemini-query', {
      detail: { query }
    });
    window.dispatchEvent(event);
  };

  const triggerVideoGeneration = () => {
    setIsRendering(true);
    setRenderProgress(0);
    setRenderStep('টুইন-টাওয়ার ভল্যুম বিশ্লেষণ...');
    
    const steps = [
      { p: 15, s: 'মডেলের শরীরের অ্যানাটমি এবং কাস্টম মেজারমেন্ট লোড করা হচ্ছে...' },
      { p: 35, s: 'ফ্যাব্রিক ড্র্যাপ ভেক্টর ও উইন্ড ফাস্টনেস ক্যালকুলেশন...' },
      { p: 60, s: '১৫% কাপড় ক্যাটাগরি সাশ্রয়ের প্যাটার্ন ও নেস্টিং ফিট সেটআপ...' },
      { p: 85, s: 'জেমিনি ওমনি থ্রি-ডি মডেল ক্যাটওয়াক অ্যানিমেশন রিগিং সংস্থাপন...' },
      { p: 98, s: '৩ডি ওমনি ফ্যাশন ভিডিও রেন্ডারিং চূড়ান্ত করা হচ্ছে...' },
      { p: 100, s: 'ভিডিও জেনারেটিং কমপ্লিট!' }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      setRenderProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRendering(false);
          setVideoGenerated(true);
          return 100;
        }
        
        const nextProgress = prev + 5;
        const matchingStep = steps.find(st => nextProgress >= st.p && nextProgress < st.p + 10);
        if (matchingStep) {
          setRenderStep(matchingStep.s);
        }
        
        return nextProgress;
      });
    }, 150);
  };

  function getFabricName(type: string): string {
    if (type.includes('Silk')) return 'Silk Georgette';
    if (type.includes('Cotton')) return 'Pure Bangladeshi Cotton';
    if (type.includes('Velvet')) return 'Royal Velvet Plush';
    if (type.includes('Chiffon')) return 'Semi Sheer Chiffon';
    return type;
  }

  return (
    <div className="space-y-6 antialiased text-[#cbd5e1] font-sans">
      
      {/* Title block with Neon Rec Button */}
      <div className="flex items-center justify-between bg-black/40 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500/20 to-neutral-900 rounded-xl border border-amber-500/30 flex items-center justify-center">
            <Video className="w-5 h-5 text-amber-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-black text-white uppercase tracking-wider">ওমনি থ্রি-ডি মোশন স্টুডিও</h3>
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
            </div>
            <p className="text-[10px] text-slate-500">ফ্যাব্রিকের ভাঁজ ও সাশ্রয়ী কাটিং ভিডিও সিমুলেটর</p>
          </div>
        </div>

        <button 
          onClick={askGeminiAboutVideo}
          className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all"
        >
          <Bot className="w-3.5 h-3.5" />
          ওমনি ওস্তাদকে জিজ্ঞেস করুন
        </button>
      </div>

      {/* NEW: Simulation Type Tab Selectors */}
      <div className="grid grid-cols-2 gap-2 bg-[#10141e]/80 p-1 rounded-xl border border-white/5">
        <button
          onClick={() => setSimulationType('fabric')}
          className={`py-2 text-xs font-bold uppercase transition-all rounded-lg flex items-center justify-center gap-2 ${
            simulationType === 'fabric'
              ? 'bg-gradient-to-r from-cyan-900/40 to-cyan-800/20 border border-cyan-500/30 text-cyan-300 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Wind className="w-3.5 h-3.5" />
          শুধু কাপড় (Wave Fabric Only)
        </button>
        <button
          onClick={() => setSimulationType('model')}
          className={`py-2 text-xs font-bold uppercase transition-all rounded-lg flex items-center justify-center gap-2 ${
            simulationType === 'model'
              ? 'bg-gradient-to-r from-amber-950/40 to-amber-900/20 border border-amber-500/40 text-amber-300 shadow-md animate-pulse'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          রানিং এআই মডেল পরিহিত মুড (Runway Wearing)
        </button>
      </div>

      {/* NEW: Background Scene selector when Model Mode is active */}
      {simulationType === 'model' && (
        <div className="bg-[#121625]/60 p-3 rounded-xl border border-amber-500/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">এআই ব্যাকগ্রাউন্ড স্টেজ (Select Runway Scene)</span>
            <span className="text-[9px] text-slate-500 font-mono">prompt updates instantly</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'cyber', label: 'সাইবার লাউঞ্জ', desc: 'Cyber Lounge' },
              { id: 'heritage', label: 'লালবাগ কেল্লা', desc: 'Lalbagh Fort' },
              { id: 'atelier', label: 'প্যারিসীয় স্টুডিও', desc: 'Parisian Studio' }
            ].map((scene) => (
              <button
                key={scene.id}
                onClick={() => setModelTheme(scene.id as any)}
                className={`p-2 rounded-lg border text-left transition-all relative ${
                  modelTheme === scene.id
                    ? 'bg-amber-500/10 border-amber-500 text-white shadow-sm'
                    : 'bg-black/20 border-white/5 text-slate-400 hover:border-white/10 hover:text-slate-300'
                }`}
              >
                <div className="text-[10px] font-black">{scene.label}</div>
                <div className="text-[8px] opacity-60 font-mono">{scene.desc}</div>
                {modelTheme === scene.id && (
                  <span className="absolute top-1 right-1 w-1 h-1 rounded-full bg-amber-500" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Simulator Display Platform */}
      <div className="relative rounded-2xl overflow-hidden border border-white/5 bg-[#0a0c10] shadow-[0_15px_40px_rgba(0,0,0,0.8)]">
        
        <canvas 
          ref={canvasRef} 
          className="block w-full h-[360px] bg-gradient-to-b from-[#0b0c10] to-[#121620]"
        />

        {/* Video Mode Indicator Badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[8px] font-mono text-slate-300 font-bold tracking-widest uppercase">
            {videoGenerated ? 'REC ● STUDIO_OUTPUT_LIVE' : 'SIMULATION PREVIEW'}
          </span>
        </div>

        {/* Video Overlays stats bar */}
        <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 text-[8px] font-mono text-slate-400 rounded-lg border border-white/5 text-right">
          <div>FPS: 60 / FIXED</div>
          <div>RES: 1920x1080 3D</div>
        </div>

        {/* Overlay Processing Panel */}
        {isRendering && (
          <div className="absolute inset-0 bg-neutral-950/95 flex flex-col items-center justify-center p-6 text-center z-20 backdrop-blur-sm">
            <div className="font-mono text-[9px] text-amber-500 font-bold uppercase tracking-[0.2em] mb-4">
              Generating High Fidelity Cloth Video
            </div>
            
            <div className="relative w-20 h-20 mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="3"
                  fill="transparent"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="#f59e0b"
                  strokeWidth="3.5"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 36}`}
                  strokeDashoffset={`${2 * Math.PI * 36 * (1 - renderProgress / 100)}`}
                  className="transition-all duration-150"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[11px] font-mono font-black text-white">
                {renderProgress}%
              </div>
            </div>

            <p className="text-xs text-white font-bold max-w-xs">{renderStep}</p>
            <p className="text-[10px] text-slate-500 mt-1 max-w-xs">এআই জেনারেটিভ মডিউল কাপড়ের তরলতা ও পাতের ওজন সিমুলেট করছে...</p>
          </div>
        )}

        {/* Floating Audio / Render controllers on top of simulation */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/50 backdrop-blur-md p-2 rounded-xl border border-white/5 z-10">
          <div className="flex gap-2">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 bg-amber-500 text-neutral-950 hover:bg-amber-400 rounded-lg transition-all"
              title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button 
              onClick={() => {
                timeRef.current = 0;
              }}
              className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-all border border-white/10"
              title="Reset Simulation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button 
              onClick={triggerVideoGeneration}
              disabled={isRendering}
              className="px-4 py-1.5 bg-[#f59e0b] hover:bg-amber-400 text-neutral-950 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-[0.97]"
            >
              <RefreshCw className={`w-3 h-3 ${isRendering ? 'animate-spin' : ''}`} />
              {videoGenerated ? 'নতুন ভিডিও রেন্ডার' : 'ওমনি ভিডিও রেন্ডার'}
            </button>
          </div>
        </div>

      </div>

      {/* Physics Controllers Console */}
      <div className="bg-[#10141e] rounded-2xl border border-white/5 p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <h4 className="text-xs font-black uppercase tracking-wide text-white">টেইলর ফিজিক্স ট্র্যাকার (Physics Tuning)</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-cyan-400" /> বাতাসের গতিবেগ</span>
              <span className="font-mono text-cyan-400 font-bold">{physics.windSpeed} km/h</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={physics.windSpeed} 
              onChange={e => setPhysics(prev => ({ ...prev, windSpeed: parseInt(e.target.value) }))}
              className="w-full accent-cyan-400 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1"><Gauge className="w-3.5 h-3.5 text-amber-500" /> কাপড়ের ওজন ও ঘনত্ব</span>
              <span className="font-mono text-amber-400 font-bold">{physics.weight} g/m²</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="150" 
              value={physics.weight} 
              onChange={e => setPhysics(prev => ({ ...prev, weight: parseInt(e.target.value) }))}
              className="w-full accent-amber-500 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>ইলাস্টিসিটি ও টানার ক্ষমতা</span>
              <span className="font-mono text-emerald-400 font-bold">{physics.elasticity}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={physics.elasticity} 
              onChange={e => setPhysics(prev => ({ ...prev, elasticity: parseInt(e.target.value) }))}
              className="w-full accent-emerald-400 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>চমক ও গ্লস (Fabric Gloss/Shine)</span>
              <span className="font-mono text-yellow-400 font-bold">{physics.shine}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={physics.shine} 
              onChange={e => setPhysics(prev => ({ ...prev, shine: parseInt(e.target.value) }))}
              className="w-full accent-yellow-400 bg-black/40 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

        </div>

        {/* Quick Material Presets */}
        <div className="pt-2 border-t border-white/5 flex flex-wrap gap-2 items-center">
          <span className="text-[10px] text-slate-500 uppercase font-bold mr-1">ফ্যাব্রিক প্রিসেট:</span>
          {['Pure Silk Silk', 'Premium Cotton', 'Heavy Velvet', 'Sheer Chiffon'].map(preset => (
            <button
              key={preset}
              onClick={() => {
                if (preset === 'Pure Silk Silk') {
                  setPhysics({ windSpeed: 45, weight: 15, elasticity: 90, gravity: 9.8, shine: 95 });
                } else if (preset === 'Premium Cotton') {
                  setPhysics({ windSpeed: 30, weight: 45, elasticity: 40, gravity: 9.8, shine: 20 });
                } else if (preset === 'Heavy Velvet') {
                  setPhysics({ windSpeed: 15, weight: 80, elasticity: 30, gravity: 12.0, shine: 65 });
                } else if (preset === 'Sheer Chiffon') {
                  setPhysics({ windSpeed: 60, weight: 10, elasticity: 95, gravity: 8.5, shine: 40 });
                }
              }}
              className="px-2.5 py-1 text-[9px] bg-white/5 hover:bg-white/10 rounded-md border border-white/10 text-slate-300 transition-all font-sans font-bold active:scale-[0.96]"
            >
              {preset.split(' ').pop()} Settings
            </button>
          ))}
        </div>
      </div>

      {/* AI Prompt Generator Panel */}
      <div className="bg-[#111522] rounded-2xl border border-white/5 overflow-hidden">
        <div className="bg-[#182030] px-5 py-3 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-black uppercase tracking-wider text-white">ভিডিও জেনারেশনের এআই প্রম্পট স্ক্রিপ্ট</span>
          </div>
          
          <button 
            onClick={copyPromptToClipboard}
            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all ${
              copiedPrompt 
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400' 
                : 'bg-black/30 border border-white/10 hover:bg-amber-500 hover:text-neutral-950 text-slate-300'
            }`}
          >
            {copiedPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copiedPrompt ? 'কপি হয়েছে' : 'কপি স্ক্রিপ্ট'}
          </button>
        </div>

        <div className="p-4 bg-black/20 text-[10px] text-slate-400 font-mono leading-relaxed border-b border-white/5 select-all">
          "{generatedAiVideoPrompt}"
        </div>

        <div className="p-4 bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-slate-500 leading-tight">
            <Tv className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Sora / Midjourney / Runway Gen-3 প্ল্যাটফর্মে এই স্ক্রিপ্ট হুবহু ব্যবহার করুন।</span>
          </div>

          <button 
            onClick={askGeminiAboutVideo}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 font-black text-xs rounded-xl hover:from-amber-400 hover:to-amber-500 shrink-0 transition-all shadow-lg active:scale-[0.97] uppercase tracking-wide"
          >
            ওমনি ওস্তাদকে ডিটেইল জিজ্ঞেস করুন
          </button>
        </div>
      </div>

    </div>
  );
}
