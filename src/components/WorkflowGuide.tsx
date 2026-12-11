import { ExternalLink, CheckCircle2, AlertCircle, ListOrdered } from 'lucide-react';

export default function WorkflowGuide() {
  const steps = [
    {
      num: 1,
      title: "ছবি বিশ্লেষণ (AI)",
      desc: "ড্রেসের ছবি আপলোড করুন। প্রম্পট ১ ব্যবহার করে নিখুঁত ডিজাইন বিশ্লেষণ বের করুন।"
    },
    {
      num: 2,
      title: "স্পেসিফিকেশন তৈরি",
      desc: "ডিজাইন আউটপুটটি সেভ করুন। এটি হবে আপনার তৈরির মূল গাইড বা 'সোর্স অফ ট্রুথ'।"
    },
    {
      num: 3,
      title: "শরীরের মাপ সমন্বয়",
      desc: "গ্রাহকের উচ্চতা, ওজন এবং বডি টাইপ অনুযায়ী ডিজাইন পরিবর্তন করুন।"
    },
    {
      num: 4,
      title: "প্যাটার্ন গ্রেডিং",
      desc: "একাধিক সাইজ (যেমন XS থেকে 3XL) তৈরি করার জন্য প্রম্পট ২ ব্যবহার করুন।"
    },
    {
      num: 5,
      title: "ভিজ্যুয়াল রেন্ডারিং",
      desc: "কাপড়টি তৈরির পর কেমন দেখাবে তা দেখতে Midjourney বা DALL-E দিয়ে ছবি তৈরি করুন।"
    },
    {
      num: 6,
      title: "কাটিং ও সেলাই",
      desc: "চূড়ান্ত গাইড নিয়ে কাটিং এবং সেলাই শুরু করুন।"
    }
  ];

  return (
    <div className="space-y-10">
      <div className="mb-8 p-6 bg-gradient-to-r from-[#111622] to-[#161c2b] rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <h2 className="text-xl font-black tracking-tight text-white uppercase flex items-center gap-2">
          <ListOrdered className="w-5 h-5 text-amber-500" />
          ধাপে ধাপে সিলেকশন ও কাটিং গাইড
        </h2>
        <p className="text-slate-400 text-xs mt-1 leading-relaxed">ছবি থেকে ড্রেস ডিজাইন ও নিঁখুত কাটিং ফর্মুলা তৈরির প্রফেশনাল পথরেখা।</p>
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <div key={step.num} className="group relative flex gap-5 bg-[#141824] p-5 rounded-2xl border border-white/5 transition-all duration-300 hover:border-amber-500/20 hover:bg-[#1a2030]/80 shadow-lg">
            <div className="flex-shrink-0 w-8 h-8 bg-amber-500 text-neutral-950 rounded-full flex items-center justify-center font-black text-xs shadow-md shadow-amber-500/20 group-hover:scale-110 transition-transform">
              {step.num}
            </div>
            <div>
              <h3 className="font-black text-white text-xs uppercase tracking-wider mb-1 group-hover:text-amber-400 transition-colors">{step.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-2xl flex gap-4">
          <CheckCircle2 className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-black text-amber-400 uppercase tracking-widest mb-1">প্রয়োজনীয় মেটেরিয়াল সাজেশন</p>
            <p className="text-slate-300 leading-relaxed">
              সিল্কের জন্য হালকা সুঁচ, সুতির জন্য ১৪ নম্বর সুঁচ এবং মখমল বা ভেলভেটের জন্য ১৬ নম্বর সিঙ্গার নিডেল ব্যবহার করুন।
            </p>
          </div>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex gap-4">
          <AlertCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-black text-emerald-400 uppercase tracking-widest mb-1">দেশি ট্র্যাডিশনাল প্যাটার্ন টিপস</p>
            <p className="text-slate-300 leading-relaxed">
              সালোয়ার-কামিজ বা ব্লাউজের ডার্ট সেলাই করতে অবশ্যই কাপড়ের সোজা গ্রেইনের সাথে সমান্তরাল দাগ দিয়ে সেলাই করবেন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
