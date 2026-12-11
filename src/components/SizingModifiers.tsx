import PromptBox from './PromptBox';
import { Ruler } from 'lucide-react';

export default function SizingModifiers() {
  const modifiers = [
    {
      title: "Hourglass Body (সমঞ্জস্যপূর্ণ বা বালিঘড়ি অবয়ব)",
      content: `**Adjustment Strategy:**
- Maintain bust and hip proportions equally.
- Take in waist significantly (typically 25–30cm difference from bust/hip).
- Add curved princess seams to define waist.
- Reduce ease at waist to 2–3cm.
- Ensure skirt has adequate hip ease for movement.

**Notes:** Avoid boxy shapes. Preferred silhouettes: fit-and-flare, wrap, sheath with waist seam.`
    },
    {
      title: "Pear / Triangle Body (নাশপাতি আকৃতির অবয়ব)",
      content: `**Adjustment Strategy:**
- Grade hips 1–2 sizes larger than bust.
- Add hip room in side seams and back panel.
- Reduce shoulder width if needed.
- Use a-line or fit-and-flare skirt for smooth hip drape.
- Add full hip adjustment (+3–5cm) at hip curve.

**Notes:** Bodice may be fitted at standard size while skirt grades up. Avoid clingy fabrics at hip/thigh zone.`
    },
    {
      title: "Apple / Round Midsection (গোলাকার বা আপেল সদৃশ অবয়ব)",
      content: `**Adjustment Strategy:**
- Add extra ease at waist and abdomen (minimum 4–6cm ease).
- Use empire waist or high-waist seam above fullest point.
- Add a tummy panel or gather below bust.
- Reduce dart intake at waist.
- Use vertical seam lines to elongate torso.

**Notes:** Prefer flowing fabrics with drape. Avoid tight waistbands or clingy fabric at midsection.`
    },
    {
      title: "Rectangle / Straight Body (সোজা চারকোনা অবয়ব)",
      content: `**Adjustment Strategy:**
- Add shaping to create visual waist definition.
- Increase dart intake or add waist seam.
- Add ruffles, flounces, or peplum to create hip curve illusion.
- Use wrap-style or belted designs.
- Minimal ease at waist (1–2cm) to create definition.

**Notes:** Avoid shapeless sack-style silhouettes. Preferred: fit-and-flare, wrap, peplum, asymmetric hemlines.`
    },
    {
      title: "Inverted Triangle / Broad Shoulder (বিপরীত ত্রিভুজাকার কাঁধ)",
      content: `**Adjustment Strategy:**
- Narrow shoulder seams by 1–2cm.
- Reduce armhole width.
- Add volume to hip/skirt area with flounces, pleats, or A-line flare.
- Avoid boat necks and puff sleeves.
- Lower neckline to balance width.
- Add hip yoke or pockets to add visual weight below waist.

**Notes:** Preferred: A-line, full skirt, wrap styles with volume at hem.`
    },
    {
      title: "Plus Size / Full Figure General Modifiers (পূর্ণাঙ্গ অবয়ব এবং চওড়া মাপ)",
      content: `**Adjustment Strategy:**
- Increase ease at underarm (min 5cm), across back (3cm), and full hip (4–6cm).
- Lower armhole by 1.5–2cm for arm movement comfort.
- Add full bust adjustment if cup size exceeds C.
- Use bra-friendly strap placement.
- Reinforce lining at stress points (underarm, seat).
- Ensure skirt length accounts for hip rise.

**Notes:** Use fabric with 4-way stretch or sufficient ease for comfort. Grade each size independently — do not simply scale uniformly.`
    }
  ];

  return (
    <div className="space-y-4">
      <div className="mb-8 p-6 bg-gradient-to-r from-[#111622] to-[#161c2b] rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <h2 className="text-xl font-black tracking-tight text-white uppercase flex items-center gap-2">
          <Ruler className="w-5 h-5 text-amber-500" />
          শরীরের গঠন ও গঠন টাইপ মডিফায়ার
        </h2>
        <p className="text-slate-400 text-xs mt-1 leading-relaxed">নিখুঁত ফিটিং এবং পোশাকের আকার সমন্বয় করার জন্য মূল টেমপ্লেটটির শেষে এই বিশেষ ফর্মুলাগুলো সংযুক্ত করে জেমিনি বা মিডজার্নিকে দিতে পারেন।</p>
      </div>

      <div className="grid grid-cols-1 gap-1">
        {modifiers.map((mod, idx) => (
          <PromptBox key={idx} title={mod.title} content={mod.content} />
        ))}
      </div>
    </div>
  );
}
