import PromptBox from './PromptBox';
import { Wand2 } from 'lucide-react';

export default function ReadyPrompts() {
  const prompts = [
    {
      title: "Prompt 1 — Dress Analysis & Pattern Extraction",
      content: `# Role
You are an expert fashion designer and pattern maker. 

# Task
Analyze the attached dress photo and extract the following in structured detail:

1. **SILHOUETTE:** Overall shape (A-line, sheath, wrap, ballgown, shift, etc.)
2. **NECKLINE:** Type, depth, and finishing (e.g., V-neck, 6cm depth, satin binding)
3. **SLEEVES:** Style, length, fit, and finishing details
4. **BODICE:** Construction (dart placement, seam lines, boning if any)
5. **SKIRT:** Fullness, length, hem type, lining
6. **FABRIC:** Estimate weight, drape, texture, likely fiber content
7. **CLOSURES:** Back/front opening, zipper, buttons, ties
8. **EMBELLISHMENTS:** Lace, embroidery, beading, pleats, tucks
9. **DESIGN LINES:** Princess seams, empire waist, yoke, etc.

# Output
Output as a structured JSON-ready specification I can use to draft a sewing pattern. Include fabric yardage estimate for sizes XS–3XL.`
    },
    {
      title: "Prompt 2 — Multi-Size Pattern Grading",
      content: `# Role
You are a professional pattern grader. 

# Task
Using the dress specification below, create a complete grading table for the following size range:

**SIZES:** XS (0-2) / S (4-6) / M (8-10) / L (12-14) / XL (16-18) / XXL (20-22) / 3XL (24-26)

For each size, specify:
- Bust / Waist / Hip / Back Length measurements
- Seam allowance adjustments per panel
- Ease allowances (fitted = 2-4cm, semi-fitted = 5-8cm, relaxed = 9+cm)
- Length grading for petite (−5cm), regular, and tall (+5cm) variants

---
[PASTE DRESS SPEC FROM PROMPT 1 HERE]
---

# Output
Output a grading chart table. Flag any design elements that require special grading attention (e.g., curved hems, structured bodices, bias cuts).`
    },
    {
      title: "Prompt 3 — Body-Type Customization",
      content: `# Role
You are a couture fitting specialist. 

# Task
I want to alter the dress pattern below for a specific client. Apply fitting adjustments for:

**CLIENT MEASUREMENTS:**
- **Height:** [HEIGHT]
- **Weight:** [WEIGHT]
- **Bust:** [BUST cm]
- **Waist:** [WAIST cm]
- **Hips:** [HIP cm]
- **Back length:** [BACK cm]
- **Arm length:** [ARM cm]
- **Body type:** [Apple / Pear / Hourglass / Rectangle / Inverted Triangle]

**ADJUSTMENTS REQUIRED:**
1. Bust alteration (full bust / small bust adjustment if needed)
2. Swayback / forward shoulder corrections
3. Hip/thigh alterations (full hip, high hip)
4. Length adjustments (bodice, skirt, sleeves)
5. Ease modifications for comfort and movement
6. Neckline/armhole re-fitting if shoulders are non-standard

---
[PASTE DRESS SPEC HERE]
---

# Output
Provide a numbered list of pattern modifications with measurement amounts. Then output the adjusted specification.`
    },
    {
      title: "Prompt 4 — AI Image Generation",
      content: `# Prompt
Fashion design rendering of **[DRESS TYPE]** dress. 

## Style Analysis
- **Reference:** [SILHOUETTE], [NECKLINE], [FABRIC TYPE], [COLOR/PRINT]. 
- **Figure:** Professional fashion illustration on a [SIZE/BODY TYPE] female figure. 
- **Views:** Technical flat sketch alongside 3D rendering. Show front view, back view, and side view. 

## Details
- Include fabric swatch detail and construction notes overlay. 
- **Style:** Vogue fashion editorial, haute couture technical drawing, clean white studio background. 
- **Quality:** Ultra-detailed garment texture, professional fashion photography lighting, 8K resolution. 
- **Specs:** Designed for size [SIZE], measurements: bust [X]cm, waist [Y]cm, hip [Z]cm. 

**Settings:** --ar 3:4 --style raw --v 6`
    },
    {
      title: "Prompt 5 — Google Flow API 4-Second Animated Video Generation",
      content: `# Role
You are an expert AI fashion video director utilizing Google Flow API and Gemini Omni Motion Models.

# Task
Generate an ultra-realistic 4-second animated runway loop video of the final dress specification below.

**GARMENT SPECIFICATIONS:**
- **Fabric:** [FABRIC TYPE, e.g. Silk Georgette / Bangladeshi Cotton / Royal Velvet]
- **Color:** [HEX OR NAME, e.g. #d4af37 Golden Amber]
- **Silhouette:** [A-line / Maxi / Kameez / Bodycon / Ballgown]
- **Key Details:** [Darts, seam allowances, hem flare, neckline]

**CLIENT MEASUREMENTS:**
- Height: [HEIGHT]cm | Bust: [BUST]cm | Waist: [WAIST]cm | Hip: [HIP]cm

# 4-Second Motion Choreography:
- **0.0s - 1.0s (Establishing):** Dolly-in camera pan focusing on neckline, shoulder ease, and bodice seams.
- **1.0s - 2.0s (First Stride):** Model steps forward; realistic fluid wave ripple across hemline with dual-layer fabric aerodynamics.
- **2.0s - 3.0s (Drape Dynamics):** Side angle showing waist darts tension and specular fabric sheen reacting to golden studio fill.
- **3.0s - 4.0s (Loop Completion):** Seamless 360-degree studio glide returning smoothly to initial pose for perfect infinite video loop.

**Google Flow API Settings:**
- Duration: 4.00s | FPS: 60 | Resolution: 1080p | Aspect Ratio: 16:9 or 9:16 | Flow Vector: 1.2m/s`
    }
  ];

  return (
    <div className="space-y-4">
      <div className="mb-8 p-6 bg-gradient-to-r from-[#111622] to-[#161c2b] rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <h2 className="text-xl font-black tracking-tight text-white uppercase flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-amber-500 animate-pulse" />
          তৈরি প্রম্পট লাইব্রেরি — সরাসরি ক্যাচ করুন
        </h2>
        <p className="text-slate-400 text-xs mt-1 leading-relaxed">যেকোনো এআই অ্যাপ্লিকেশনে (যেমন ChatGPT বা Gemini ওমনি) আমাদের এই স্পেসিফিকেশন কপি করে হুবহু ফিটিং এক্সট্রাক্ট করতে পারবেন।</p>
      </div>

      <div className="grid grid-cols-1 gap-1">
        {prompts.map((prompt, idx) => (
          <PromptBox key={idx} title={prompt.title} content={prompt.content} />
        ))}
      </div>
    </div>
  );
}
