import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Download, 
  Sparkles, 
  Film, 
  Video, 
  Sliders, 
  Layers, 
  Copy, 
  Check, 
  Eye, 
  RefreshCw, 
  Share2, 
  Maximize2,
  Clock,
  Zap,
  Info,
  ChevronRight
} from 'lucide-react';

export interface GoogleFlowVideoStudioProps {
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
  customization?: {
    bodyType?: string;
    skinTone?: string;
    hairColor?: string;
    hairstyle?: string;
    faceType?: string;
  };
  onClose?: () => void;
  isEmbedded?: boolean;
}

export default function GoogleFlowVideoStudio({
  fabricType = 'Cotton',
  fabricColor = '#d4af37',
  styles = ['A-line'],
  measurements = { height: '165', weight: '58', bust: '90', waist: '70', hip: '95', back: '40' },
  customization = { bodyType: 'Athletic', skinTone: '#efd2bc' },
  onClose,
  isEmbedded = false
}: GoogleFlowVideoStudioProps) {
  // Video duration strictly 4.0 seconds as requested
  const DURATION = 4.0; 

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('16:9');
  const [motionStyle, setMotionStyle] = useState<'catwalk' | 'flow' | 'turn' | 'hologram'>('catwalk');
  const [stageTheme, setStageTheme] = useState<'cyber' | 'heritage' | 'atelier' | 'minimal'>('heritage');
  const [showHoloOverlay, setShowHoloOverlay] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [serverVideoUrl, setServerVideoUrl] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'player' | 'timeline' | 'prompt' | 'specs'>('player');

  // AI Choreography state from Google Flow API
  const [choreography, setChoreography] = useState<any>({
    prompt: `A hyper-realistic 4-second cinematic haute couture runway loop. Professional South Asian fashion model walking gracefully in a bespoke ${fabricType} dress (${fabricColor}), showing fluid physical fabric draping, realistic hem flutter, and exquisite bespoke stitch seams. Camera glides in a smooth 4-second forward tracking pan with golden ambient studio illumination. 8K resolution, 60fps.`,
    timeline: [
      { time: "0.0s - 1.0s", title: "ইনসেপশন ও নেকলাইন ফ্রেম", description: "ড্রেসের নেকলাইন এবং কাঁধের ফিটিং উপস্থাপন ও ক্যামেরা গ্লাইড শুরু।" },
      { time: "1.0s - 2.0s", title: "প্রথম স্ট্রাইড ও ফ্যাব্রিক রিপল", description: "মডেলের প্রথম ক্যাটওয়াক কদম এবং কাপড়ের ভাঁজে বাতাসের বেগ প্রতিক্রিয়া।" },
      { time: "2.0s - 3.0s", title: "কোমর ও হিপ ড্র্যাপ ট্রানজিশন", description: "কোমর ডার্ট এবং সাইড সিম বরাবর কাপড়ের নিখুঁত ফিট ও আলোর প্রতিফলন।" },
      { time: "3.0s - 4.0s", title: "লুপ সমাপ্তি ও ব্যালেন্সড পোজ", description: "৩৬০° স্টুডিও টার্ন সমাপ্ত হয়ে শুরু পজিশনে ৪ সেকেন্ডের স্মুথ লুপ সম্পূর্ণ।" }
    ],
    cameraSpecs: { lens: "85mm f/1.4 Cine", motion: "Forward Dolly Pan", lighting: "Golden Warm Rim + Atelier Fill" },
    flowParameters: { frameRate: 60, flowVectorSpeed: "1.2 m/s", clothWindElasticity: "88%" }
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(performance.now());
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Calculate body scale based on measurements
  const bustVal = parseInt(measurements.bust) || 90;
  const waistVal = parseInt(measurements.waist) || 70;
  const hipVal = parseInt(measurements.hip) || 95;
  const heightVal = parseInt(measurements.height) || 165;

  // Auto request Google Flow Choreography synthesis on mount
  useEffect(() => {
    const fetchChoreography = async () => {
      try {
        const res = await fetch('/api/google-flow/video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            duration: 4,
            aspectRatio,
            dressSpec: {
              fabric: fabricType,
              color: fabricColor,
              style: styles.join(', '),
              measurements,
              bodyType: customization.bodyType,
              theme: stageTheme
            }
          })
        });
        const data = await res.json();
        if (data.choreography) {
          setChoreography(data.choreography);
        }
        if (data.videoBase64) {
          const url = data.videoBase64.startsWith('http') || data.videoBase64.startsWith('data:')
            ? data.videoBase64
            : `data:${data.videoMimeType || 'video/mp4'};base64,${data.videoBase64}`;
          setServerVideoUrl(url);
        }
      } catch (err) {
        console.warn('Google Flow API auto-choreography note:', err);
      }
    };

    fetchChoreography();
  }, [fabricType, fabricColor, styles, stageTheme]);

  // Main Canvas 4-Second Animated Video Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions based on chosen aspect ratio
    let targetWidth = 640;
    let targetHeight = 360; // 16:9
    if (aspectRatio === '9:16') {
      targetWidth = 360;
      targetHeight = 640;
    } else if (aspectRatio === '1:1') {
      targetWidth = 480;
      targetHeight = 480;
    }

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    lastTimestampRef.current = performance.now();

    const render = (now: number) => {
      const delta = (now - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = now;

      // Update 4-second timeline
      setCurrentTime(prevTime => {
        if (!isPlaying) return prevTime;
        let next = prevTime + delta * playbackSpeed;
        if (next >= DURATION) {
          if (isLooping) {
            next = next % DURATION;
          } else {
            next = DURATION;
            setIsPlaying(false);
          }
        }
        return next;
      });

      // Clear Canvas
      ctx.clearRect(0, 0, targetWidth, targetHeight);

      // Current 0.0 to 1.0 progress through the 4-second video
      const progress = (currentTime % DURATION) / DURATION;
      const angle = progress * Math.PI * 2; // Full 360 degree cycle over 4 seconds

      // Background Gradient depending on Stage Theme
      let bgGrad = ctx.createLinearGradient(0, 0, 0, targetHeight);
      if (stageTheme === 'cyber') {
        bgGrad.addColorStop(0, '#060a12');
        bgGrad.addColorStop(1, '#0e1626');
      } else if (stageTheme === 'heritage') {
        bgGrad.addColorStop(0, '#120b08');
        bgGrad.addColorStop(1, '#24140c');
      } else if (stageTheme === 'atelier') {
        bgGrad.addColorStop(0, '#101216');
        bgGrad.addColorStop(1, '#1b1f28');
      } else {
        bgGrad.addColorStop(0, '#0a0a0c');
        bgGrad.addColorStop(1, '#141418');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, targetWidth, targetHeight);

      // Draw Grid / Runway perspective
      ctx.strokeStyle = stageTheme === 'cyber' ? 'rgba(6, 182, 212, 0.12)' : 'rgba(245, 158, 11, 0.12)';
      ctx.lineWidth = 1;
      const horizonY = targetHeight * 0.72;
      const cX = targetWidth / 2;

      // Runway floor perspective lines
      for (let x = -targetWidth; x <= targetWidth * 2; x += 40) {
        ctx.beginPath();
        ctx.moveTo(cX, horizonY - 40);
        ctx.lineTo(x, targetHeight);
        ctx.stroke();
      }

      // Horizontal depth rings
      for (let y = horizonY; y <= targetHeight; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(targetWidth, y);
        ctx.stroke();
      }

      // Stage Light Beam Accent
      const lightGrad = ctx.createRadialGradient(cX, horizonY, 20, cX, horizonY, targetWidth * 0.7);
      lightGrad.addColorStop(0, stageTheme === 'cyber' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(245, 158, 11, 0.18)');
      lightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(0, 0, targetWidth, targetHeight);

      // Model Dynamics over 4-second timeline
      // Walk frequency: 2 complete step cycles in 4 seconds
      const walkCycle = Math.sin(angle * 2);
      const walkCos = Math.cos(angle * 2);
      const walkHeightBob = Math.abs(walkCos) * 5;

      // Model position calculations
      const modelScale = targetHeight / 480;
      const modelCenterX = cX + (motionStyle === 'turn' ? Math.sin(angle) * 20 : 0);
      const modelBaseY = horizonY + 20;

      // Head
      const headRadius = 14 * modelScale;
      const headY = modelBaseY - 240 * modelScale + walkHeightBob;

      // Draw Head & Face silhouette
      ctx.fillStyle = customization.skinTone || '#efd2bc';
      ctx.beginPath();
      ctx.arc(modelCenterX, headY, headRadius, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = customization.hairColor || '#1f1f23';
      ctx.beginPath();
      ctx.arc(modelCenterX, headY - 3, headRadius * 1.05, Math.PI * 0.8, Math.PI * 2.2);
      ctx.fill();

      // Neck & Chest
      const neckY = headY + headRadius;
      const chestY = neckY + 25 * modelScale;
      const waistY = chestY + 45 * modelScale;
      const hipY = waistY + 45 * modelScale;
      const hemY = modelBaseY - 15 * modelScale;

      // Garment dynamic widths based on measurements
      const bustWidth = (bustVal * 0.42) * modelScale;
      const waistWidth = (waistVal * 0.35) * modelScale;
      const hipWidth = (hipVal * 0.45) * modelScale;
      
      // Dynamic skirt flare based on style and 4s wind motion
      let flareFactor = 1.6;
      if (styles.includes('বডিকন (Bodycon)') || styles.includes('Bodycon')) flareFactor = 0.95;
      else if (styles.includes('বলগাউন (Ballgown)') || styles.includes('Ballgown')) flareFactor = 2.4;
      else if (styles.includes('ম্যাক্সি (Maxi)') || styles.includes('Maxi')) flareFactor = 1.8;

      const windFlutter = Math.sin(angle * 4 + currentTime * 3) * (12 * modelScale);
      const hemLeftX = modelCenterX - (hipWidth * flareFactor) + windFlutter * 0.5;
      const hemRightX = modelCenterX + (hipWidth * flareFactor) + windFlutter;

      // Parse fabric color for gradient rendering
      ctx.save();

      // Draw Limbs behind dress
      ctx.strokeStyle = customization.skinTone || '#efd2bc';
      ctx.lineWidth = 6 * modelScale;
      ctx.lineCap = 'round';

      // Left leg
      const legStrideLeft = walkCycle * 25 * modelScale;
      ctx.beginPath();
      ctx.moveTo(modelCenterX - 10 * modelScale, hipY);
      ctx.lineTo(modelCenterX - 12 * modelScale + legStrideLeft * 0.7, modelBaseY - 50 * modelScale);
      ctx.lineTo(modelCenterX - 14 * modelScale + legStrideLeft, modelBaseY);
      ctx.stroke();

      // Right leg
      const legStrideRight = -walkCycle * 25 * modelScale;
      ctx.beginPath();
      ctx.moveTo(modelCenterX + 10 * modelScale, hipY);
      ctx.lineTo(modelCenterX + 12 * modelScale + legStrideRight * 0.7, modelBaseY - 50 * modelScale);
      ctx.lineTo(modelCenterX + 14 * modelScale + legStrideRight, modelBaseY);
      ctx.stroke();

      // Draw Main Final Dress Mesh
      const dressGrad = ctx.createLinearGradient(
        modelCenterX - bustWidth, chestY, 
        modelCenterX + bustWidth + windFlutter, hemY
      );
      dressGrad.addColorStop(0, fabricColor);
      dressGrad.addColorStop(0.5, adjustColorBrightness(fabricColor, 20));
      dressGrad.addColorStop(1, adjustColorBrightness(fabricColor, -25));

      ctx.fillStyle = dressGrad;
      ctx.strokeStyle = adjustColorBrightness(fabricColor, 40);
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      // Neckline
      ctx.moveTo(modelCenterX - 12 * modelScale, neckY + 5);
      ctx.quadraticCurveTo(modelCenterX, neckY + 18 * modelScale, modelCenterX + 12 * modelScale, neckY + 5);
      
      // Right Shoulder to Bust
      ctx.lineTo(modelCenterX + bustWidth, chestY);
      // Right Waist
      ctx.quadraticCurveTo(modelCenterX + waistWidth + 2, (chestY + waistY) / 2, modelCenterX + waistWidth, waistY);
      // Right Hip
      ctx.quadraticCurveTo(modelCenterX + hipWidth + 4, (waistY + hipY) / 2, modelCenterX + hipWidth, hipY);
      // Right Hem
      ctx.quadraticCurveTo(modelCenterX + hipWidth * flareFactor, (hipY + hemY) / 2, hemRightX, hemY);
      // Bottom Hemline with realistic dynamic cloth wave
      ctx.quadraticCurveTo(modelCenterX + windFlutter * 0.3, hemY + 8 * modelScale, hemLeftX, hemY);
      // Left Hem to Hip
      ctx.quadraticCurveTo(modelCenterX - hipWidth * flareFactor, (hipY + hemY) / 2, modelCenterX - hipWidth, hipY);
      // Left Hip to Waist
      ctx.quadraticCurveTo(modelCenterX - waistWidth - 2, (waistY + hipY) / 2, modelCenterX - waistWidth, waistY);
      // Left Bust
      ctx.quadraticCurveTo(modelCenterX - bustWidth, (chestY + waistY) / 2, modelCenterX - bustWidth, chestY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dynamic Cloth Folds / Seams Shading
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.lineWidth = 1.5;
      for (let fold = -2; fold <= 2; fold++) {
        const foldOffset = fold * (waistWidth * 0.35);
        const waveSway = Math.sin(angle * 3 + fold) * (8 * modelScale);
        ctx.beginPath();
        ctx.moveTo(modelCenterX + foldOffset, waistY);
        ctx.quadraticCurveTo(
          modelCenterX + foldOffset * 1.3 + waveSway, 
          (waistY + hemY) / 2, 
          modelCenterX + foldOffset * (flareFactor * 1.1) + windFlutter * 0.6, 
          hemY - 2
        );
        ctx.stroke();
      }

      // Golden Seam Details & Belt Accent
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(modelCenterX - waistWidth, waistY);
      ctx.lineTo(modelCenterX + waistWidth, waistY);
      ctx.stroke();

      // Arms & Hands swing
      ctx.strokeStyle = customization.skinTone || '#efd2bc';
      ctx.lineWidth = 4 * modelScale;
      // Left Arm
      const armSwingLeft = -walkCycle * 18 * modelScale;
      ctx.beginPath();
      ctx.moveTo(modelCenterX - bustWidth, chestY);
      ctx.lineTo(modelCenterX - bustWidth - 8 * modelScale, waistY + armSwingLeft * 0.5);
      ctx.lineTo(modelCenterX - bustWidth - 6 * modelScale + armSwingLeft, hipY + 15 * modelScale);
      ctx.stroke();

      // Right Arm
      const armSwingRight = walkCycle * 18 * modelScale;
      ctx.beginPath();
      ctx.moveTo(modelCenterX + bustWidth, chestY);
      ctx.lineTo(modelCenterX + bustWidth + 8 * modelScale, waistY + armSwingRight * 0.5);
      ctx.lineTo(modelCenterX + bustWidth + 6 * modelScale + armSwingRight, hipY + 15 * modelScale);
      ctx.stroke();

      ctx.restore();

      // Real-time Holographic CAD & Flow Vector Overlay
      if (showHoloOverlay) {
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;

        // Bust Guide Line
        ctx.beginPath();
        ctx.moveTo(modelCenterX - bustWidth - 15, chestY);
        ctx.lineTo(modelCenterX + bustWidth + 15, chestY);
        ctx.stroke();

        // Waist Guide Line
        ctx.beginPath();
        ctx.moveTo(modelCenterX - waistWidth - 15, waistY);
        ctx.lineTo(modelCenterX + waistWidth + 15, waistY);
        ctx.stroke();

        // Hip Guide Line
        ctx.beginPath();
        ctx.moveTo(modelCenterX - hipWidth - 15, hipY);
        ctx.lineTo(modelCenterX + hipWidth + 15, hipY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Small Specs HUD
        ctx.fillStyle = '#06b6d4';
        ctx.font = 'bold 8px Courier New';
        ctx.fillText(`BUST: ${bustVal}cm`, modelCenterX + bustWidth + 20, chestY + 3);
        ctx.fillText(`WAIST: ${waistVal}cm`, modelCenterX + waistWidth + 20, waistY + 3);
        ctx.fillText(`HIP: ${hipVal}cm`, modelCenterX + hipWidth + 20, hipY + 3);

        // Motion flow vector indicator
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        const vX = 25;
        const vY = targetHeight - 35;
        ctx.beginPath();
        ctx.moveTo(vX, vY);
        ctx.lineTo(vX + 35 + Math.sin(angle * 2) * 10, vY);
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.fillText(`FLOW VECTOR: ${(1.2 + Math.sin(angle) * 0.3).toFixed(2)} m/s`, vX, vY - 8);
      }

      // On-Screen Studio Timecode Overlay (Top Right)
      const secFormatted = currentTime.toFixed(2).padStart(4, '0');
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(targetWidth - 110, 12, 98, 22);
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 10px Courier New';
      ctx.fillText(`REC ● 00:0${secFormatted}`, targetWidth - 102, 27);

      // Loop animation frame
      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentTime, isPlaying, isLooping, playbackSpeed, aspectRatio, motionStyle, stageTheme, showHoloOverlay, fabricColor, fabricType, styles, measurements, customization]);

  // Color helper function
  function adjustColorBrightness(hex: string, percent: number): string {
    const cleanHex = hex.replace('#', '');
    const num = parseInt(cleanHex, 16);
    let r = (num >> 16) + Math.round(255 * (percent / 100));
    let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
    let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  // Record exact 4.0-second video stream directly to playable webm/mp4 file
  const handleRecord4SecondVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setIsRecording(true);
      setCurrentTime(0);
      setIsPlaying(true);
      recordedChunksRef.current = [];

      const stream = canvas.captureStream(60); // 60 FPS capture
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 5000000 // 5 Mbps quality
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        setIsRecording(false);
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;

      // Stop recorder after exactly 4.05 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 4050);

    } catch (err) {
      console.error('Video recording failed:', err);
      setIsRecording(false);
    }
  };

  // Download recorded video file
  const handleDownloadVideo = () => {
    const downloadUrl = recordedVideoUrl || serverVideoUrl;
    if (!downloadUrl) {
      handleRecord4SecondVideo();
      return;
    }
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `tailor_bd_${fabricType.toLowerCase()}_4s_google_flow_video.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Trigger Google Flow API Call
  const handleGenerateGoogleFlowVideo = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/google-flow/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration: 4,
          aspectRatio,
          prompt: choreography.prompt,
          dressSpec: {
            fabric: fabricType,
            color: fabricColor,
            style: styles.join(', '),
            measurements,
            bodyType: customization.bodyType,
            theme: stageTheme
          }
        })
      });
      const data = await res.json();
      if (data.choreography) {
        setChoreography(data.choreography);
      }
      if (data.videoBase64) {
        const url = data.videoBase64.startsWith('http') || data.videoBase64.startsWith('data:')
          ? data.videoBase64
          : `data:${data.videoMimeType || 'video/mp4'};base64,${data.videoBase64}`;
        setServerVideoUrl(url);
      }
      // Also automatically trigger client-side recorded video capture
      handleRecord4SecondVideo();
    } catch (err) {
      console.error('Error generating Google Flow video:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(choreography.prompt || '');
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className={`relative bg-[#090b10] rounded-3xl border border-amber-500/30 overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] ${
      isEmbedded ? 'w-full' : 'max-w-5xl mx-auto my-6'
    }`}>
      
      {/* Top Banner Accent Line */}
      <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-cyan-400 to-amber-500 animate-pulse" />

      {/* Header Bar */}
      <div className="p-4 sm:p-5 bg-[#0e121a] border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/20 to-neutral-950 border border-amber-500/40 flex items-center justify-center shadow-lg shadow-amber-500/10">
            <Film className="w-5 h-5 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-white uppercase tracking-wider">
                গুগল ফ্লো এপিআই — ৪ সেকেন্ডের অ্যানিমেটেড ভিডিও
              </h2>
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold">
                4.0s FLOW API
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              চূড়ান্ত ড্রেসের ফিজিক্যাল ড্র্যাপ ও ৩৬০° রানওয়ে মুভমেন্টের শর্ট ভিডিও জেনারেটর
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRecord4SecondVideo}
            disabled={isRecording}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              isRecording
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{isRecording ? 'রেকর্ড হচ্ছে...' : '৪s ক্লিপ রেকর্ড'}</span>
          </button>

          <button
            onClick={handleDownloadVideo}
            className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-black text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-[0.98]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ভিডিও ডাউনলোড (MP4/WebM)</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all ml-1"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        
        {/* LEFT / CENTER: Interactive 4-Second Video Screen */}
        <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col items-center justify-center bg-black/40 border-r border-white/5">
          
          {/* Aspect Ratio & Mode Quick Bar */}
          <div className="w-full flex items-center justify-between mb-3 text-[10px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="font-bold uppercase tracking-wider text-slate-400">এসপেক্ট রেশিও:</span>
              {(['16:9', '9:16', '1:1'] as const).map(ratio => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-2 py-0.5 rounded font-mono font-bold transition-all ${
                    aspectRatio === ratio
                      ? 'bg-amber-500 text-neutral-950'
                      : 'bg-white/5 hover:bg-white/10 text-slate-400'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHoloOverlay(!showHoloOverlay)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded transition-all font-mono font-bold text-[9px] ${
                  showHoloOverlay
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-white/5 text-slate-400'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>CAD কন্ট্যুর</span>
              </button>
            </div>
          </div>

          {/* Canvas Video Viewport */}
          <div className="relative w-full rounded-2xl overflow-hidden border border-white/10 bg-[#06080d] flex items-center justify-center shadow-2xl">
            <canvas
              ref={canvasRef}
              className="max-h-[380px] w-auto max-w-full object-contain"
            />

            {/* Recording Active HUD Badge */}
            {isRecording && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-red-500/40 text-red-300 text-[10px] font-mono font-bold animate-pulse">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span>CAPTURING 4.0s RUNWAY VIDEO STREAM...</span>
              </div>
            )}

            {/* Ready to Download Badge */}
            {recordedVideoUrl && !isRecording && (
              <div className="absolute bottom-16 left-4 flex items-center gap-2 bg-emerald-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/40 text-emerald-300 text-[9px] font-mono font-bold">
                <Check className="w-3 h-3" />
                <span>4.0s ক্লিপ প্রস্তুত রয়েছে</span>
              </div>
            )}
          </div>

          {/* Video Scrub Bar & 4-Second Controls Console */}
          <div className="w-full mt-4 bg-[#111520] p-3 rounded-2xl border border-white/5 space-y-2">
            
            {/* Timeline Progress Bar */}
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-amber-400 font-bold tabular-nums">
                00:0{currentTime.toFixed(2)}
              </span>
              
              <div className="flex-1 relative flex items-center">
                <input
                  type="range"
                  min="0"
                  max={DURATION}
                  step="0.01"
                  value={currentTime}
                  onChange={(e) => {
                    setCurrentTime(parseFloat(e.target.value));
                    setIsPlaying(false);
                  }}
                  className="w-full accent-amber-500 bg-black/60 h-2 rounded-lg appearance-none cursor-pointer"
                />
                
                {/* 1s interval tick marks */}
                <div className="absolute inset-x-0 -bottom-3 flex justify-between pointer-events-none px-1 text-[7px] font-mono text-slate-500">
                  <span>0.0s</span>
                  <span>1.0s</span>
                  <span>2.0s</span>
                  <span>3.0s</span>
                  <span>4.0s</span>
                </div>
              </div>

              <span className="font-mono text-[10px] text-slate-400 font-bold tabular-nums">
                00:04.00
              </span>
            </div>

            {/* Playback Buttons Row */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl transition-all shadow-md active:scale-95"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setCurrentTime(0)}
                  className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all border border-white/5 active:scale-95"
                  title="Rewind to 0s"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold transition-all border ${
                    isLooping
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-white/5 text-slate-500 border-white/5'
                  }`}
                >
                  LOOP: {isLooping ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="flex items-center gap-1 text-[10px]">
                <span className="text-slate-500 font-mono">গতি:</span>
                {[0.5, 1.0, 1.5].map(spd => (
                  <button
                    key={spd}
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-2 py-0.5 rounded font-mono font-bold transition-all ${
                      playbackSpeed === spd
                        ? 'bg-white/20 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT: Google Flow API Specification & Choreography Panel */}
        <div className="lg:col-span-4 p-4 sm:p-5 bg-[#0b0e15] flex flex-col justify-between space-y-4">
          
          <div className="space-y-4">
            
            {/* Tabs for Sidebar */}
            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 text-[10px] font-bold">
              {[
                { id: 'timeline', label: '৪s টাইমলাইন' },
                { id: 'prompt', label: 'ফ্লো প্রম্পট' },
                { id: 'specs', label: 'ক্যামেরা ও ড্র্যাপ' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-1.5 rounded-lg transition-all text-center ${
                    activeTab === tab.id
                      ? 'bg-amber-500 text-neutral-950 font-black'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: 4-Second Dynamic Timeline */}
            {activeTab === 'timeline' && (
              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-black flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>৪ সেকেন্ডের কোরোগ্রাফি ধাপ:</span>
                </div>

                <div className="space-y-2">
                  {choreography.timeline?.map((step: any, idx: number) => {
                    const isStepActive = currentTime >= idx && currentTime < idx + 1;
                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border transition-all ${
                          isStepActive
                            ? 'bg-amber-500/10 border-amber-500/40 text-white shadow-md'
                            : 'bg-black/20 border-white/5 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[9px] font-black text-amber-400">
                            {step.time}
                          </span>
                          <span className="text-[9px] font-bold text-slate-300">
                            {step.title}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 leading-snug">
                          {step.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: Google Flow Prompt Script */}
            {activeTab === 'prompt' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-black">
                    Google Flow API Payload:
                  </span>
                  <button
                    onClick={handleCopyPrompt}
                    className="px-2 py-0.5 rounded text-[9px] bg-white/10 hover:bg-white/20 text-slate-300 font-mono flex items-center gap-1"
                  >
                    {copiedPrompt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedPrompt ? 'কপি হয়েছে' : 'কপি প্রম্পট'}
                  </button>
                </div>

                <div className="p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-[9px] text-slate-300 leading-relaxed max-h-56 overflow-y-auto custom-scrollbar select-all">
                  {choreography.prompt}
                </div>

                <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[9px] text-amber-200/90 leading-relaxed">
                  💡 <strong>টিপ:</strong> এই প্রম্পটটি Google Flow API, Veo অথবা Midjourney / Runway প্ল্যাটফর্মে সরাসরি ইনপুট দিয়ে হুবহু ৪ সেকেন্ডের পোশাকের মোশন জেনারেট করতে পারবেন।
                </div>
              </div>
            )}

            {/* TAB 3: Camera & Cloth Physics */}
            {activeTab === 'specs' && (
              <div className="space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-black">
                  ক্যামেরা ও কাপড়ের প্যারামিটার:
                </div>

                <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-2 text-[10px]">
                  <div className="flex justify-between text-slate-400">
                    <span>ক্যামেরা লেন্স:</span>
                    <span className="text-white font-mono font-bold">{choreography.cameraSpecs?.lens || '85mm f/1.4'}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>ক্যামেরা মোশন:</span>
                    <span className="text-white font-mono font-bold">{choreography.cameraSpecs?.motion || 'Dolly Track'}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>আলো ও স্টুডিও ফিল:</span>
                    <span className="text-amber-400 font-mono font-bold">{choreography.cameraSpecs?.lighting || 'Atelier Warm'}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>ফ্রেম রেট:</span>
                    <span className="text-emerald-400 font-mono font-bold">60 FPS Ultra-Fluid</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>ফ্যাব্রিক ইলাস্টিসিটি:</span>
                    <span className="text-cyan-400 font-mono font-bold">{choreography.flowParameters?.clothWindElasticity || '88%'}</span>
                  </div>
                </div>

                {/* Motion Style Selector */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">মোশন স্টাইল নির্বাচন:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'catwalk', label: 'ক্যাটওয়াক স্ট্রাইড' },
                      { id: 'flow', label: 'ফ্যাব্রিক ওয়েভ ড্র্যাপ' },
                      { id: 'turn', label: '৩৬০° স্টুডিও টার্ন' },
                      { id: 'hologram', label: 'হলো-ক্যাড রিভিল' }
                    ].map(style => (
                      <button
                        key={style.id}
                        onClick={() => setMotionStyle(style.id as any)}
                        className={`p-1.5 rounded-lg border text-[9px] font-bold transition-all ${
                          motionStyle === style.id
                            ? 'bg-amber-500/20 border-amber-500 text-white'
                            : 'bg-black/20 border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stage Environment Selector */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">রানওয়ে ব্যাকগ্রাউন্ড:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'heritage', label: 'লালবাগ দুর্গ ঐতিহ্য' },
                      { id: 'cyber', label: 'সাইবার লাউঞ্জ' },
                      { id: 'atelier', label: 'প্যারিসীয় অ্যাটেলিয়ার' },
                      { id: 'minimal', label: 'মিনিমালিস্ট লাইট' }
                    ].map(stg => (
                      <button
                        key={stg.id}
                        onClick={() => setStageTheme(stg.id as any)}
                        className={`p-1.5 rounded-lg border text-[9px] font-bold transition-all ${
                          stageTheme === stg.id
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                            : 'bg-black/20 border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {stg.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Bottom Primary Trigger Button */}
          <div className="pt-4 border-t border-white/5">
            <button
              onClick={handleGenerateGoogleFlowVideo}
              disabled={isGenerating}
              className="w-full py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Google Flow API ভিডিও প্রসেস হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>গুগল ফ্লো এপিআই রি-জেনারেট করুন</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
