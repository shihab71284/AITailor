import React, { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  PerspectiveCamera, 
  OrthographicCamera,
  Environment, 
  ContactShadows, 
  Float, 
  Html,
  GizmoHelper,
  GizmoViewcube,
  Stage,
  Grid
} from '@react-three/drei';
import * as THREE from 'three';
import { Ruler, Maximize2, Info, Box, Layers, Video, Camera, Scissors, Layout, Sparkles, Loader2, Film } from 'lucide-react';
import { analyzePattern, extractClothingVectors, extractCandidateFeatures } from '../services/deepSeekService';
import { useEffect } from 'react';
import FabricVideoSimulation from './FabricVideoSimulation';
import GoogleFlowVideoStudio from './GoogleFlowVideoStudio';

const PerspectiveCube = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
    <line x1="12" y1="22" x2="12" y2="15.5" />
    <polyline points="22 8.5 12 15.5 2 8.5" />
  </svg>
);

const OrthographicCube = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="4" y="4" width="16" height="16" rx="1" />
  </svg>
);

const PatternPiece = ({ name, path, x, y, scale = 1, rotation = 0 }: { name: string, path: string, x: number, y: number, scale?: number, rotation?: number }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale}) rotate(${rotation})`} className="group/piece cursor-move">
    <path 
      d={path} 
      fill="none" 
      stroke="#06b6d4" 
      strokeWidth="2" 
      strokeDasharray="4 2" 
      className="transition-all group-hover/piece:stroke-white group-hover/piece:stroke-[3px]"
    />
    <path 
      d={path} 
      fill="rgba(6, 182, 212, 0.05)" 
      className="transition-all group-hover/piece:fill-cyan-500/10"
    />
    <text 
      x="0" 
      y="-10" 
      className="text-[12px] fill-cyan-400 font-bold uppercase tracking-widest opacity-40 group-hover/piece:opacity-100 transition-opacity"
      textAnchor="middle"
    >
      {name}
    </text>
  </g>
);

const PatternView = ({ measurements, fabricType, customization, styles }: { measurements: Measurements, fabricType: string, customization: any, styles: string[] }) => {
  const [insights, setInsights] = useState<string | null>(null);
  const [vectors, setVectors] = useState<any | null>(null);
  const [candidateFeatures, setCandidateFeatures] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [candidateLoading, setCandidateLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoading(true);
      const result = await analyzePattern(measurements, fabricType);
      setInsights(result);
      setLoading(false);
    };
    fetchInsights();
  }, [measurements, fabricType]);

  const handleAudit = async () => {
    setAuditLoading(true);
    const result = await extractClothingVectors(customization, styles);
    setVectors(result);
    setAuditLoading(false);
  };

  const handleCandidateExtraction = async () => {
    setCandidateLoading(true);
    const description = `A ${fabricType} dress with ${styles.join(', ')} style. Measurements: Height ${measurements.height}, Waist ${measurements.waist}, Hips ${measurements.hip}. Customization: ${JSON.stringify(customization)}`;
    const result = await extractCandidateFeatures(description);
    setCandidateFeatures(result);
    setCandidateLoading(false);
  };

  // Simple path generator for a bodice front
  const frontBodice = "M -40,-60 L 40,-60 L 50,0 L 40,60 L -40,60 L -50,0 Z";
  const backBodice = "M -40,-60 L 40,-60 L 45,0 L 40,60 L -40,60 L -45,0 Z";
  const sleeve = "M -30,-40 C -15,-60 15,-60 30,-40 L 40,40 L -40,40 Z";
  const skirt = "M -50,-80 L 50,-80 L 80,80 L -80,80 Z";

  return (
    <div className="absolute inset-0 bg-[#0f1115] flex items-center justify-center p-8 overflow-hidden z-0">
      <div className="absolute inset-0 opacity-10" style={{ 
        backgroundImage: 'radial-gradient(#31353f 1px, transparent 1px)', 
        backgroundSize: '20px 20px' 
      }} />
      
      <div className="relative w-full h-full flex flex-col items-center justify-center">
        <svg viewBox="-300 -300 600 600" className="w-[85%] h-[85%] drop-shadow-[0_0_20px_rgba(6,182,212,0.2)]">
          {/* Connection Lines (Simulating seams) */}
          <line x1="-150" y1="-80" x2="0" y2="-80" stroke="#1e293b" strokeWidth="1" strokeDasharray="5,5" />
          <line x1="150" y1="-80" x2="0" y2="-80" stroke="#1e293b" strokeWidth="1" strokeDasharray="5,5" />

          {/* Pattern Pieces */}
          <PatternPiece name="Front Bodice" path={frontBodice} x={0} y={-100} scale={1.2} />
          <PatternPiece name="Back Bodice" path={backBodice} x={0} y={100} scale={1.2} />
          <PatternPiece name="Sleeve L" path={sleeve} x={-180} y={0} scale={1} rotation={15} />
          <PatternPiece name="Sleeve R" path={sleeve} x={180} y={0} scale={1} rotation={-15} />
          <PatternPiece name="Skirt Panel" path={skirt} x={0} y={240} scale={0.8} />
        </svg>

        {/* DeepSeek Insights Panel */}
        <div className="absolute top-2 left-2 flex flex-col gap-2 max-w-[280px] pointer-events-auto">
          <div className="bg-neutral-900/40 backdrop-blur-3xl border border-white/5 rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-cyan-500/20 rounded-lg">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <p className="text-[10px] text-white font-black uppercase tracking-[0.2em]">Tailor Analysis</p>
            </div>
            
            {loading ? (
              <div className="flex items-center gap-3 py-4">
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                <span className="text-[10px] text-cyan-200/50 font-bold animate-pulse">ANALYZING...</span>
              </div>
            ) : (
              <div className="text-[9px] text-cyan-100/90 leading-relaxed font-medium bg-cyan-500/5 border border-cyan-500/10 p-2.5 rounded-xl italic">
                "{insights}"
              </div>
            )}
          </div>

          <button 
            onClick={handleAudit}
            disabled={auditLoading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-xl group border border-white/10"
          >
            {auditLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 group-hover:animate-pulse" />
            )}
            {auditLoading ? 'Extracting Vectors...' : 'Run Technical Audit'}
          </button>

          <button 
            onClick={handleCandidateExtraction}
            disabled={candidateLoading}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-xl group border border-white/10"
          >
            {candidateLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Layout className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
            )}
            {candidateLoading ? 'Vectorizing...' : 'Candidate Feature Extractor'}
          </button>
        </div>

        {/* Candidate Features Panel */}
        {candidateFeatures && (
          <div className="absolute top-2 left-[290px] max-w-[280px] pointer-events-auto">
            <div className="bg-neutral-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-left-4">
              <div className="bg-cyan-500/20 px-4 py-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-3 bg-cyan-400 rounded-full" />
                  <p className="text-[9px] text-cyan-100 font-bold uppercase tracking-[0.15em]">CANDIDATE VECTORS</p>
                </div>
              </div>
              
              <div className="p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-[7px] text-white/40 uppercase font-bold tracking-widest">Category</p>
                  <p className="text-[10px] text-white font-medium">{candidateFeatures.METADATA_CATEGORY}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[7px] text-white/40 uppercase font-bold tracking-widest">Material Vector</p>
                  <p className="text-[10px] text-white font-medium">{candidateFeatures.MATERIAL_VECTOR}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[7px] text-white/40 uppercase font-bold tracking-widest">Seasonal Fit</p>
                  <p className="text-[10px] text-white font-medium">{candidateFeatures.SEASONAL_FIT}</p>
                </div>
                <div className="pt-2 border-t border-white/5">
                  <p className="text-[7px] text-cyan-400 uppercase font-black tracking-widest mb-1.5">Semantic Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {candidateFeatures.SEMANTIC_TAGS?.split(',').map((tag: string, i: number) => (
                      <span key={i} className="text-[7px] bg-cyan-500/10 text-cyan-200/70 px-1.5 py-0.5 rounded uppercase border border-cyan-500/20">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* X-Algorithm Vector Panel */}
        {vectors && (
          <div className="absolute top-2 right-2 max-w-[280px] pointer-events-auto">
            <div className="bg-neutral-900/60 backdrop-blur-3xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in slide-in-from-right-4">
              <div className="bg-indigo-500/20 px-4 py-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-3 bg-indigo-400 rounded-full" />
                  <p className="text-[9px] text-indigo-100 font-bold uppercase tracking-[0.15em]">X-CLOTHING VECTORS</p>
                </div>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <p className="text-[7px] text-white/40 uppercase font-bold tracking-widest">Silhouette</p>
                    <p className="text-[10px] text-white font-medium">{vectors.SILHOUETTE}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[7px] text-white/40 uppercase font-bold tracking-widest">Neckline</p>
                    <p className="text-[10px] text-white font-medium">{vectors.NECKLINE}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[7px] text-white/40 uppercase font-bold tracking-widest">Sleeves</p>
                  <p className="text-[10px] text-white font-medium">{vectors.SLEEVES}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <p className="text-[7px] text-indigo-400 uppercase font-black tracking-widest">Two-Tower Matching</p>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.isArray(vectors.COMPONENT_VECTORS) && vectors.COMPONENT_VECTORS.map((v: string, i: number) => (
                      <span key={i} className="text-[8px] bg-white/5 text-white/70 px-2 py-0.5 rounded border border-white/5 uppercase">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
        <div className="bg-neutral-900/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full flex gap-4 text-[10px] font-bold text-white/40 shadow-2xl">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full border border-cyan-500 border-dashed" />
            <span>SEAM ALLOWANCE: 1.5cm</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-cyan-500/20 rounded-sm" />
            <span>GRAIN LINE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface Measurements {
  height: string;
  weight: string;
  bust: string;
  waist: string;
  hip: string;
  back: string;
}

interface Customization {
  bodyType: string;
  skinTone: string;
  hairColor: string;
  hairstyle: string;
  faceType: string;
}

const MeasurementGuide = ({ position, label, value, color, visible }: { position: [number, number, number], label: string, value: string, color: string, visible: boolean }) => {
  if (!visible) return null;
  
  return (
    <group position={position}>
      {/* Horizontal Circle/Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.31, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      
      {/* Label */}
      <Html distanceFactor={4} position={[0.4, 0, 0]}>
        <div className="flex flex-col bg-white/90 backdrop-blur-sm border border-neutral-200 px-2 py-1 rounded shadow-sm whitespace-nowrap animate-in fade-in slide-in-from-left-1">
          <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-tighter">{label}</span>
          <span className="text-[10px] font-mono font-bold text-neutral-900">{value} cm</span>
        </div>
      </Html>
    </group>
  );
};

const Mannequin = ({ measurements, fabricColor, showGuides, customization, styles }: { measurements: Measurements; fabricColor: string; showGuides: boolean; customization: Customization; styles: string[] }) => {
  const group = useRef<THREE.Group>(null);

  // Normalize measurements or provide defaults
  let bust = (parseInt(measurements.bust) || 90) / 100;
  let waist = (parseInt(measurements.waist) || 70) / 100;
  let hip = (parseInt(measurements.hip) || 95) / 100;
  const height = (parseInt(measurements.height) || 165) / 100;

  // Apply body type modifiers
  if (customization.bodyType === 'Curvy') {
    bust *= 1.15;
    hip *= 1.25;
    waist *= 0.95;
  } else if (customization.bodyType === 'Athletic') {
    bust *= 1.05;
    waist *= 1.02;
    hip *= 1.05;
  } else if (customization.bodyType === 'Petite') {
    bust *= 0.85;
    waist *= 0.8;
    hip *= 0.85;
  } else if (customization.bodyType === 'Slim') {
    bust *= 0.88;
    waist *= 0.9;
    hip *= 0.9;
  }

  // Animation for slight rotation
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  const isDrapedStyle = styles.some(s => ['A-line', 'Maxi', 'Ballgown', 'Empire'].includes(s));
  const isKameez = styles.some(s => s.toLowerCase().includes('kameez'));

  return (
    <group ref={group} position={[0, -height / 2, 0]}>
      {/* Guides */}
      <MeasurementGuide 
        position={[0, height * 0.8, 0]} 
        label="Bust" 
        value={measurements.bust} 
        color="#ec4899" 
        visible={showGuides}
      />
      <MeasurementGuide 
        position={[0, height * 0.56, 0]} 
        label="Waist" 
        value={measurements.waist} 
        color="#3b82f6" 
        visible={showGuides}
      />
      <MeasurementGuide 
        position={[0, height * 0.35, 0]} 
        label="Hip" 
        value={measurements.hip} 
        color="#8b5cf6" 
        visible={showGuides}
      />

      {/* Head */}
      <mesh position={[0, height * 0.95, 0]}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial color={customization.skinTone} />
      </mesh>

      {/* Hair - Simple styles */}
      <mesh position={[0, height * 0.98, 0]}>
        {customization.hairstyle === 'Long' ? (
           <cylinderGeometry args={[0.08, 0.1, 0.25, 32]} />
        ) : (
          <sphereGeometry args={[0.085, 32, 16, 0, Math.PI * 2, 0, Math.PI / 1.7]} />
        )}
        <meshStandardMaterial color={customization.hairColor} roughness={0.9} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, height * 0.9, 0]}>
        <cylinderGeometry args={[0.035, 0.04, 0.06]} />
        <meshStandardMaterial color={customization.skinTone} />
      </mesh>

      {/* Dress - Upper (Bodice) */}
      <mesh position={[0, height * 0.75, 0]}>
        <cylinderGeometry args={[bust * 0.35, waist * 0.35, height * 0.25, 32]} />
        <meshStandardMaterial color={fabricColor} roughness={0.4} metalness={0.1} />
      </mesh>
      
      {/* Bust Detail */}
      <group position={[0, height * 0.75, bust * 0.15]}>
        <mesh position={[-bust * 0.15, 0, 0]}>
          <sphereGeometry args={[bust * 0.12, 32, 32]} />
          <meshStandardMaterial color={fabricColor} roughness={0.4} metalness={0.1} />
        </mesh>
        <mesh position={[bust * 0.15, 0, 0]}>
          <sphereGeometry args={[bust * 0.12, 32, 32]} />
          <meshStandardMaterial color={fabricColor} roughness={0.4} metalness={0.1} />
        </mesh>
      </group>

      {/* Dress - Lower (Skirt) */}
      {isDrapedStyle ? (
        <mesh position={[0, height * 0.3, 0]}>
          <cylinderGeometry 
            args={[
              waist * 0.35, 
              styles.includes('Ballgown') ? hip * 1.5 : (styles.includes('Maxi') ? hip * 1.2 : hip * 0.8), 
              height * 0.6, 
              32, 
              1, 
              false
            ]} 
          />
          <meshStandardMaterial color={fabricColor} roughness={0.4} metalness={0.1} side={THREE.DoubleSide} />
        </mesh>
      ) : isKameez ? (
        <group position={[0, height * 0.35, 0]}>
          <mesh>
            <boxGeometry args={[hip * 0.8, height * 0.7, 0.1]} />
            <meshStandardMaterial color={fabricColor} roughness={0.4} metalness={0.1} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, height * 0.48, 0]}>
          <cylinderGeometry args={[waist * 0.35, hip * 0.42, height * 0.3, 32]} />
          <meshStandardMaterial color={fabricColor} roughness={0.4} metalness={0.1} />
        </mesh>
      )}

      {/* Legs (Visible if not ballgown) */}
      {!styles.includes('Ballgown') && !styles.includes('Maxi') && (
        <group position={[0, height * 0.15, 0]}>
          <mesh position={[-0.1, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.03, height * 0.45]} />
            <meshStandardMaterial color={customization.skinTone} />
          </mesh>
          <mesh position={[0.1, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.03, height * 0.45]} />
            <meshStandardMaterial color={customization.skinTone} />
          </mesh>
        </group>
      )}

      {/* Arms */}
      <group position={[0, height * 0.78, 0]}>
        <mesh position={[-bust * 0.45, -height * 0.15, 0]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.035, 0.025, height * 0.35]} />
          <meshStandardMaterial color={customization.skinTone} />
        </mesh>
        <mesh position={[bust * 0.45, -height * 0.15, 0]} rotation={[0, 0, -0.15]}>
          <cylinderGeometry args={[0.035, 0.025, height * 0.35]} />
          <meshStandardMaterial color={customization.skinTone} />
        </mesh>
      </group>

      {/* Stand Base */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.4, 0.45, 0.05, 32]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
};

const FallbackBlueprintView = ({ 
  measurements, 
  fabricType, 
  customization, 
  styles, 
  viewMode,
  wireframe,
  showGuides
}: { 
  measurements: Measurements; 
  fabricType: string; 
  customization: Customization; 
  styles: string[]; 
  viewMode: 'fit' | 'cad';
  wireframe: boolean;
  showGuides: boolean;
}) => {
  const bust = parseInt(measurements.bust) || 90;
  const waist = parseInt(measurements.waist) || 70;
  const hip = parseInt(measurements.hip) || 95;
  const height = parseInt(measurements.height) || 165;
  const back = parseInt(measurements.back) || 40;

  let bodyFactor = 1.0;
  if (customization.bodyType === 'Curvy') bodyFactor = 1.15;
  else if (customization.bodyType === 'Petite') bodyFactor = 0.85;
  else if (customization.bodyType === 'Slim') bodyFactor = 0.9;
  else if (customization.bodyType === 'Athletic') bodyFactor = 1.05;

  const bWidth = bust * 0.45 * bodyFactor;
  const wWidth = waist * 0.45 * bodyFactor;
  const hWidth = hip * 0.45 * bodyFactor;
  const sWidth = back * 0.9 * bodyFactor;

  const cX = 200;
  const shoulderY = 130;
  const bustY = 175;
  const waistY = 240;
  const hipY = 300;
  const ankleY = 460;

  const points = {
    head: { x: cX, y: 75, r: 24 },
    neckLeft: { x: cX - 12, y: 104 },
    neckRight: { x: cX + 12, y: 104 },
    shoulderLeft: { x: cX - sWidth, y: shoulderY },
    shoulderRight: { x: cX + sWidth, y: shoulderY },
    bustLeft: { x: cX - bWidth, y: bustY },
    bustRight: { x: cX + bWidth, y: bustY },
    waistLeft: { x: cX - wWidth, y: waistY },
    waistRight: { x: cX + wWidth, y: waistY },
    hipLeft: { x: cX - hWidth, y: hipY },
    hipRight: { x: cX + hWidth, y: hipY },
    skirtLeft: { x: cX - hWidth * 1.5, y: ankleY },
    skirtRight: { x: cX + hWidth * 1.5, y: ankleY }
  };

  const bodyOutlinePath = `
    M ${points.neckLeft.x} ${points.neckLeft.y}
    Q ${points.neckLeft.x - 5} ${shoulderY - 10}, ${points.shoulderLeft.x} ${points.shoulderLeft.y}
    Q ${points.bustLeft.x - 10} ${bustY - 15}, ${points.bustLeft.x} ${points.bustLeft.y}
    Q ${points.waistLeft.x} ${waistY - 25}, ${points.waistLeft.x} ${points.waistLeft.y}
    Q ${points.hipLeft.x + 5} ${hipY - 25}, ${points.hipLeft.x} ${points.hipLeft.y}
    L ${points.skirtLeft.x} ${points.skirtLeft.y}
    L ${points.skirtRight.x} ${points.skirtRight.y}
    L ${points.hipRight.x} ${points.hipRight.y}
    Q ${points.hipRight.x - 5} ${hipY - 25}, ${points.waistRight.x} ${points.waistRight.y}
    Q ${points.waistRight.x} ${waistY - 25}, ${points.bustRight.x} ${points.bustRight.y}
    Q ${points.bustRight.x + 10} ${bustY - 15}, ${points.shoulderRight.x} ${points.shoulderRight.y}
    Q ${points.neckRight.x + 5} ${shoulderY - 10}, ${points.neckRight.x} ${points.neckRight.y}
    Z
  `;

  const isCad = viewMode === 'cad';
  const strokeColor = isCad ? '#06b6d4' : '#f59e0b';
  const fillColor = isCad ? 'rgba(6, 182, 212, 0.04)' : 'rgba(245, 158, 11, 0.03)';
  const gridColor = isCad ? 'rgba(6, 182, 212, 0.04)' : 'rgba(0, 0, 0, 0.02)';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-transparent select-none">
      <div className="absolute top-16 left-4 right-4 bg-amber-500/15 border border-amber-500/30 backdrop-blur-md px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-[10px] text-amber-200 z-10 animate-fade-in shadow-xl">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="font-sans font-bold text-[10px]">হার্ডওয়্যার ৩ডি নিষ্ক্রিয় রয়েছে (WebGL Sandbox Fallback Active)</span>
        </div>
        <span className="font-mono bg-amber-500/20 px-2 py-0.5 rounded text-[8px] text-amber-300">রানিং ২ডি কন্ট্যুর</span>
      </div>

      <div className="relative w-full h-full flex items-center justify-center pt-8">
        <svg 
          viewBox="0 0 400 500" 
          className={`w-full h-full max-h-[380px] drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-300 rounded-3xl p-4 border ${
            isCad ? 'bg-[#0b0d12] border-white/5' : 'bg-[#fafafa] border-neutral-200/50'
          }`}
        >
          <defs>
            <pattern id="gridPatternFallback" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke={gridColor} strokeWidth="0.75" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gridPatternFallback)" />

          {isCad && (
            <>
              <line x1={cX} y1="0" x2={cX} y2="500" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="0.75" strokeDasharray="4 4" />
              <line x1="0" y1={bustY} x2="400" y2={bustY} stroke="rgba(6, 182, 212, 0.1)" strokeWidth="0.5" />
              <line x1="0" y1={waistY} x2="400" y2={waistY} stroke="rgba(6, 182, 212, 0.1)" strokeWidth="0.5" />
              <line x1="0" y1={hipY} x2="400" y2={hipY} stroke="rgba(6, 182, 212, 0.1)" strokeWidth="0.5" />
            </>
          )}

          <circle 
            cx={points.head.x} 
            cy={points.head.y} 
            r={points.head.r} 
            fill={isCad ? 'rgba(255, 255, 255, 0.02)' : customization.skinTone || '#efd2bc'} 
            stroke={strokeColor} 
            strokeWidth={wireframe && isCad ? '0.75' : '1.5'}
          />

          {wireframe && isCad && (
            <line 
              x1={cX} 
              y1={points.head.y + points.head.r} 
              x2={cX} 
              y2={ankleY} 
              stroke="rgba(6, 182, 212, 0.3)" 
              strokeWidth="1" 
              strokeDasharray="2 3" 
            />
          )}

          <path 
            d={bodyOutlinePath.trim()} 
            fill={fillColor} 
            stroke={strokeColor} 
            strokeWidth={wireframe && isCad ? '0.75' : '1.8'}
            strokeDasharray={wireframe && isCad ? '3 3' : 'none'}
            className="transition-all duration-300"
          />

          {showGuides && (
            <g className="animate-fade-in">
              <g>
                <line x1={cX - bWidth} y1={bustY} x2={cX + bWidth} y2={bustY} stroke="#ec4899" strokeWidth="1" strokeDasharray="3 2" />
                <circle cx={cX - bWidth} cy={bustY} r="2.5" fill="#ec4899" />
                <circle cx={cX + bWidth} cy={bustY} r="2.5" fill="#ec4899" />
                <line x1={cX + bWidth} y1={bustY} x2={310} y2={bustY} stroke="#ec4899" strokeWidth="0.5" />
                <text x="315" y={bustY + 3} className="text-[9px] fill-pink-500 font-mono font-bold">
                  B: {bust}cm
                </text>
              </g>

              <g>
                <line x1={cX - wWidth} y1={waistY} x2={cX + wWidth} y2={waistY} stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 2" />
                <circle cx={cX - wWidth} cy={waistY} r="2.5" fill="#3b82f6" />
                <circle cx={cX + wWidth} cy={waistY} r="2.5" fill="#3b82f6" />
                <line x1={cX + wWidth} y1={waistY} x2={310} y2={waistY} stroke="#3b82f6" strokeWidth="0.5" />
                <text x="315" y={waistY + 3} className="text-[9px] fill-blue-500 font-mono font-bold">
                  W: {waist}cm
                </text>
              </g>

              <g>
                <line x1={cX - hWidth} y1={hipY} x2={cX + hWidth} y2={hipY} stroke="#8b5cf6" strokeWidth="1" strokeDasharray="3 2" />
                <circle cx={cX - hWidth} cy={hipY} r="2.5" fill="#8b5cf6" />
                <circle cx={cX + hWidth} cy={hipY} r="2.5" fill="#8b5cf6" />
                <line x1={cX + hWidth} y1={hipY} x2={310} y2={hipY} stroke="#8b5cf6" strokeWidth="0.5" />
                <text x="315" y={hipY + 3} className="text-[9px] fill-purple-500 font-mono font-bold">
                  H: {hip}cm
                </text>
              </g>

              <text x="15" y="30" className={`text-[8px] font-mono font-extrabold tracking-widest ${isCad ? 'fill-cyan-400' : 'fill-amber-600'}`}>
                STRUCTURAL SPECIFICATION PROFILE:
              </text>
              <text x="15" y="44" className={`text-[7.5px] font-mono ${isCad ? 'fill-white/40' : 'fill-slate-500'}`}>
                HEIGHT: {height}CM / WEIGHT: {measurements.weight}KG
              </text>
              <text x="15" y="56" className={`text-[7.5px] font-mono ${isCad ? 'fill-white/40' : 'fill-slate-500'}`}>
                BODY TYPE MODIFIER: {customization.bodyType}
              </text>
            </g>
          )}

          <g>
            <text x="15" y="455" className={`text-[8px] font-mono font-bold uppercase tracking-wider ${isCad ? 'fill-cyan-500/40' : 'fill-slate-400'}`}>
              TEMPLATE: {styles.join(', ') || 'OMNI DRAFT'}
            </text>
            <text x="15" y="468" className={`text-[8px] font-mono ${isCad ? 'fill-cyan-500/30' : 'fill-slate-400'}`}>
              FABRIC: {fabricType.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};

export default function DressPreview3D({ measurements, fabricType, fabricColor, customization, styles = [] }: { measurements: Measurements; fabricType: string; fabricColor?: string; customization?: Customization; styles?: string[] }) {
  const [showGuides, setShowGuides] = useState(true);
  const [viewMode, setViewMode] = useState<'fit' | 'cad' | 'pattern' | 'video' | 'flow4s'>('fit');
  const [isOrthographic, setIsOrthographic] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  useEffect(() => {
    const checkWebGL = () => {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        return !!gl;
      } catch (e) {
        return false;
      }
    };
    setWebglSupported(checkWebGL());
  }, []);

  // Default customization if not provided
  const config = customization || {
    bodyType: 'Athletic',
    skinTone: '#f5f5f5',
    hairColor: '#333333',
    hairstyle: 'Bob',
    faceType: 'Oval'
  };

  const getFabricColor = (type: string) => {
    if (type.includes('Silk')) return '#d4af37';
    if (type.includes('Cotton')) return '#f0f0f0';
    if (type.includes('Linen')) return '#e3dac9';
    if (type.includes('Velvet')) return '#4a0e0e';
    if (type.includes('Chiffon')) return '#add8e6';
    if (type.includes('Lace')) return '#ffffff';
    if (type.includes('Jersey')) return '#555555';
    if (type.includes('Satin')) return '#ffc0cb';
    return '#E5E5E5';
  };

  return (
    <div className={`w-full h-[500px] rounded-2xl border transition-all duration-500 overflow-hidden relative group shadow-sm ${
      viewMode === 'cad' || viewMode === 'video' || viewMode === 'flow4s' ? 'bg-[#0f1115] border-white/5' : 'bg-neutral-50 border-neutral-100'
    }`}>
      {viewMode === 'pattern' ? (
        <PatternView 
          measurements={measurements} 
          fabricType={fabricType} 
          customization={config} 
          styles={styles} 
        />
      ) : viewMode === 'flow4s' ? (
        <div className="absolute inset-0 bg-[#0c0e16]/98 overflow-y-auto p-2 sm:p-4 custom-scrollbar z-10 select-none">
          <GoogleFlowVideoStudio 
            fabricType={fabricType}
            fabricColor={fabricColor || getFabricColor(fabricType)}
            styles={styles}
            measurements={measurements}
            customization={config}
            isEmbedded={true}
          />
        </div>
      ) : viewMode === 'video' ? (
        <div className="absolute inset-0 bg-[#0c0e16]/95 overflow-y-auto p-4 custom-scrollbar z-10 select-none">
          <FabricVideoSimulation 
            fabricType={fabricType}
            fabricColor={fabricColor || getFabricColor(fabricType)}
            styles={styles}
            measurements={measurements}
          />
        </div>
      ) : !webglSupported ? (
        <FallbackBlueprintView 
          measurements={measurements} 
          fabricType={fabricType} 
          customization={config} 
          styles={styles} 
          viewMode={viewMode}
          wireframe={wireframe}
          showGuides={showGuides}
        />
      ) : (
        <Canvas shadows gl={{ antialias: true }} className="block w-full h-full">
          {isOrthographic ? (
            <OrthographicCamera makeDefault position={[-5, 5, 5]} zoom={150} near={0.1} far={1000} />
          ) : (
            <PerspectiveCamera makeDefault position={[0, 1.5, 4]} fov={45} near={0.1} far={1000} />
          )}
          
          <OrbitControls 
            makeDefault
            enablePan={viewMode === 'cad'} 
            minDistance={1.5} 
            maxDistance={12}
            enableDamping={true}
            dampingFactor={0.05}
            autoRotate={viewMode === 'fit'}
            autoRotateSpeed={0.5}
          />
          
          {viewMode === 'cad' ? (
            <Suspense fallback={null}>
              {showGrid && (
                <Grid
                  position={[0, -0.01, 0]}
                  cellSize={0.5}
                  cellThickness={1}
                  cellColor="#31353f"
                  sectionSize={2.5}
                  sectionThickness={1.5}
                  sectionColor="#41454f"
                  fadeDistance={15}
                  fadeStrength={1}
                  followCamera={false}
                  infiniteGrid={true}
                />
              )}
              <axesHelper args={[2]} />
              <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
                <GizmoViewcube />
              </GizmoHelper>
              <fog attach="fog" args={['#0f1115', 5, 20]} />
            </Suspense>
          ) : (
            <ContactShadows 
              opacity={0.4} 
              scale={5} 
              blur={2.4} 
              far={0.8} 
              position={[0, -0.05, 0]}
            />
          )}

          <ambientLight intensity={viewMode === 'cad' ? 0.35 : 0.65} />
          {/* Main front key spotlight */}
          <spotLight position={[5, 10, 5]} angle={0.5} penumbra={1} intensity={viewMode === 'cad' ? 0.3 : 1.2} castShadow />
          {/* Rear backlight for depth separation */}
          <directionalLight position={[-5, 5, -5]} intensity={viewMode === 'cad' ? 0.1 : 0.6} />
          {/* Top-rim highlight point light */}
          <pointLight position={[0, 3, -4]} intensity={viewMode === 'cad' ? 0.2 : 0.7} color="#ffffff" />
          {/* Hemispherical fill to mimic professional photo studio reflections */}
          <hemisphereLight intensity={0.5} color={viewMode === 'cad' ? "#0d1117" : "#ffffff"} groundColor="#1a1a24" />

          <Float 
            speed={viewMode === 'fit' ? 1.5 : 0} 
            rotationIntensity={viewMode === 'fit' ? 0.5 : 0} 
            floatIntensity={viewMode === 'fit' ? 0.5 : 0}
          >
            <group scale={viewMode === 'cad' ? 1.1 : 1}>
              <Mannequin 
                measurements={measurements} 
                fabricColor={viewMode === 'cad' ? (wireframe ? '#00ffcc' : '#31353f') : (fabricColor || getFabricColor(fabricType))} 
                showGuides={showGuides}
                customization={config}
                styles={styles}
              />
              {/* Additional CAD Visuals */}
              {viewMode === 'cad' && wireframe && (
                <group>
                  <mesh position={[0, 0.8, 0]}>
                    <boxGeometry args={[1.2, 2.2, 1.2]} />
                    <meshBasicMaterial wireframe color="#00ffcc" transparent opacity={0.1} />
                  </mesh>
                </group>
              )}
            </group>
          </Float>
        </Canvas>
      )}
      
      {/* CADAM Header - Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start pointer-events-none bg-gradient-to-b from-black/20 to-transparent z-20">
        <div className="flex gap-2 pointer-events-auto">
          <div className="bg-neutral-900/80 backdrop-blur-xl border border-white/10 rounded-xl p-1 flex gap-1 shadow-2xl overflow-x-auto max-w-[280px] sm:max-w-none">
            <button 
              onClick={() => setViewMode('fit')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'fit' ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              ফিটিং ভিউ
            </button>
            <button 
              onClick={() => setViewMode('flow4s')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'flow4s' ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-neutral-950 font-black shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'text-amber-300/90 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              গুগল ফ্লো ৪s ভিডিও
            </button>
            <button 
              onClick={() => setViewMode('video')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'video' ? 'bg-amber-500 text-neutral-950 shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'text-white/60 hover:text-white'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              সিমুলেটর
            </button>
            <button 
              onClick={() => setViewMode('cad')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                viewMode === 'cad' ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)]' : 'text-white/60 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              CADAM (3D)
            </button>
            <button 
              onClick={() => setViewMode('pattern')}
              className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                viewMode === 'pattern' ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'text-white/60 hover:text-white'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              CADAM (2D)
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 pointer-events-auto items-end">
          <button 
            onClick={() => setIsOrthographic(!isOrthographic)}
            className="w-10 h-10 bg-neutral-900/80 backdrop-blur-xl border border-white/10 rounded-xl flex items-center justify-center text-white/80 hover:text-white transition-all shadow-xl group/toggle"
            title={isOrthographic ? "Perspective View" : "Orthographic View"}
          >
            {isOrthographic ? <PerspectiveCube className="w-5 h-5" /> : <OrthographicCube className="w-5 h-5" />}
          </button>
          
          <div className="bg-neutral-900/80 backdrop-blur-xl border border-white/10 rounded-xl p-1 flex flex-col gap-1 shadow-xl">
             {viewMode !== 'pattern' && (
               <button 
                  onClick={() => setShowGuides(!showGuides)}
                  className={`p-2 rounded-lg transition-all ${
                    showGuides ? 'bg-accent text-white' : 'text-white/40 hover:text-white'
                  }`}
                  title="Toggle Guides"
                >
                  <Ruler className="w-4 h-4" />
                </button>
             )}
              {viewMode === 'cad' && (
                <>
                  <button 
                    onClick={() => setWireframe(!wireframe)}
                    className={`p-2 rounded-lg transition-all ${
                      wireframe ? 'bg-cyan-500 text-white shadow-[0_0_10px_rgba(6,182,212,0.4)]' : 'text-white/40 hover:text-white'
                    }`}
                    title="Toggle Wireframe"
                  >
                    <Layers className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setShowGrid(!showGrid)}
                    className={`p-2 rounded-lg transition-all ${
                      showGrid ? 'bg-neutral-700 text-white' : 'text-white/40 hover:text-white'
                    }`}
                    title="Toggle Grid"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </>
              )}
          </div>
        </div>
      </div>

      {/* CADAM Info Panel - Bottom Left */}
      <div className="absolute bottom-4 left-4 pointer-events-none">
        {viewMode === 'fit' ? (
          <div className="bg-white/10 backdrop-blur-3xl border border-white/20 p-4 rounded-2xl max-w-[220px] shadow-2xl animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
              <p className="text-[10px] text-white font-bold uppercase tracking-widest">Fit Analysis</p>
            </div>
            <p className="text-[9px] text-white/70 leading-relaxed font-medium">
              Body interaction visualization. Use the rings to assess ease and silhouette accuracy.
            </p>
          </div>
        ) : viewMode === 'cad' ? (
          <div className="bg-cyan-500/10 backdrop-blur-3xl border border-cyan-500/30 p-4 rounded-2xl max-w-[260px] shadow-[0_0_30px_rgba(6,182,212,0.15)] animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-2 mb-2">
               <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
               <p className="text-[10px] text-cyan-400 font-black uppercase tracking-[0.2em]">CADAM CORE ENGINE</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[8px] text-cyan-200/50 uppercase font-bold">
                <span>Precision</span>
                <span className="text-cyan-400">0.01mm</span>
              </div>
              <div className="h-1 w-full bg-cyan-900/40 rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-cyan-400" />
              </div>
              <p className="text-[9px] text-cyan-100/80 leading-relaxed font-medium">
                Technical drafting view for structural validation and pattern optimization.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-indigo-500/10 backdrop-blur-3xl border border-indigo-500/30 p-4 rounded-2xl max-w-[260px] shadow-[0_0_30px_rgba(99,102,241,0.15)] animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-2 mb-2">
               <Scissors className="w-3.5 h-3.5 text-indigo-400" />
               <p className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em]">PATTERN GENERATOR</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-[9px] text-indigo-100/80 leading-relaxed font-medium">
                2D Flat pattern drafting. Automated seams and markers for production readiness.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Camera Stats - Bottom Right */}
      <div className="absolute bottom-4 right-4 pointer-events-none text-right">
        <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5 flex flex-col gap-0.5">
          <p className="text-[8px] font-mono font-bold text-white/40 uppercase tracking-tighter">Camera Matrix</p>
          <div className="flex gap-2">
             <span className="text-[9px] font-mono text-white/80 tabular-nums">P: {isOrthographic ? 'ORTHO' : 'PERS'}</span>
             <span className="text-[9px] font-mono text-white/80 tabular-nums">Z: 1.00x</span>
          </div>
        </div>
      </div>
    </div>
  );
}

