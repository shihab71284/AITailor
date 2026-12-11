import React, { useState, useRef, useEffect } from 'react';
import { Lightbulb, Sparkles, Shirt, Ruler, Scissors, ChevronRight, Send, Loader2, Bot, User, Trash2, ArrowRight } from 'lucide-react';
import { chatWithGemini, GeminiMessage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

interface Suggestion {
  id: number;
  category: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function AISuggestions() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showTips, setShowTips] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<GeminiMessage[]>([
    {
      role: 'assistant',
      content: 'আসসালামু আলাইকুম! আমি **জেমিনি ওমনি ওস্তাদ**। আপনার ফ্যাব্রিকের ধরন বা মেজারমেন্ট দিন—যেমন: কাটিং সূত্র, কত গজ কাপড় লাগবে, আরমহোল গ্রেডিং ইত্যাদি। ওমনি ফ্ল্যাশ দিয়ে সঠিক ক্যালকুলেশন দিতে প্রস্তুত।'
    }
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const suggestions: Suggestion[] = [
    {
      id: 1,
      category: 'Fabric',
      title: "সিল্ক কাপড়ের জন্য কাটিং টিপস",
      desc: "সিল্ক বা জর্জেট কাপড় কাটার সময় নিচে টিস্যু পেপার ব্যবহার করুন, এতে কাপড় পিছলে যাবে না এবং কাটিং নির্ভুল হবে।",
      icon: Shirt
    },
    {
      id: 2,
      category: 'Body Type',
      title: "Pear বডি টাইপের এ-লাইন সূত্র",
      desc: "যাদের হিপ প্রশস্ত, তাদের জন্য 'এ-লাইন' (A-line) কামিজ বা ড্রেস সবচেয়ে ভালো মানায়। এটি হিপের ওপর থেকে সুন্দরভাবে ঝুলে থাকে।",
      icon: Ruler
    },
    {
      id: 3,
      category: 'Design',
      title: "কন্ট্রাস্ট পাইপিং দিয়ে হাই-লুক",
      desc: "সলিড কালার জামায় নেকলাইন এবং হাতায় কন্ট্রাস্ট কালার পাইপিং যুক্ত করলে ড্রেসটি হাই-ফ্যাশন লুক পায়।",
      icon: Scissors
    },
    {
      id: 4,
      category: 'Fabric',
      title: "সুতি কাপড়ের সঠিক শ্রিনকেজ",
      desc: "সুতি কাপড় কাটার আগে অবশ্যই পানিতে ভিজিয়ে শুকিয়ে নিন (Shrinkage), নতুবা সেলাইয়ের পর জামা ছোট হয়ে যেতে পারে।",
      icon: Lightbulb
    },
    {
      id: 5,
      category: 'Style',
      title: "এম্পায়ার ওয়েস্ট লেআউট সুবিধা",
      desc: "খাটো উচ্চতার ব্যক্তিদের জন্য এম্পায়ার ওয়েস্ট ডিজাইন দুর্দান্ত, কারণ এটি পা লম্বা দেখায় এবং একটি ইলুউশন তৈরি করে।",
      icon: Sparkles
    },
    {
      id: 6,
      category: 'Pattern',
      title: "প্রিন্সেস সিমের ফিনিশিং টেকনিক",
      desc: "ফিনিশিং বা ফিটিং নিখুঁত করতে সাধারণ ডার্টের বদলে 'প্রিন্সেস সিম' ব্যবহার করুন। এটি বডি শেপকে আরও সুন্দর করে তোলে।",
      icon: Scissors
    }
  ];

  const categories = ['All', 'Fabric', 'Body Type', 'Design'];

  const filteredSuggestions = activeCategory === 'All' 
    ? suggestions 
    : suggestions.filter(s => s.category === activeCategory);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isLoading]);

  // Support automated integration requests from CADAM and Fabric components
  useEffect(() => {
    const handleCustomPrompt = (e: Event) => {
      const customEvent = e as CustomEvent<{ query: string }>;
      if (customEvent.detail?.query) {
        handleSendMessage(customEvent.detail.query);
      }
    };
    window.addEventListener('gemini-query', handleCustomPrompt);
    return () => window.removeEventListener('gemini-query', handleCustomPrompt);
  }, [chatMessages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isLoading) return;

    if (!textToSend) {
      setInputMessage('');
    }

    const newMessages: GeminiMessage[] = [
      ...chatMessages,
      { role: 'user', content: text }
    ];

    setChatMessages(newMessages);
    setIsLoading(true);

    try {
      const responseText = await chatWithGemini(
        newMessages,
        "You are 'Gemini Omni Flash' (জেমিনি ওমনি ফ্ল্যাশ), an expert master tailor (দর্জি মাস্টার) and creative fashion design advisor for Tailor.bd. Respond warmly, professionally, and in a friendly blend of Bengali and clear English tailoring terminology (Banglish or formal Bengali as suitable). Give high-precision formulas, math proportions, yardage tips, fabric selections, and styling suggestions. Use formatting structure like bold text, bullet points, and numbered lists. Focus heavily on garments sector automation and precision cutting."
      );
      
      setChatMessages(prev => [
        ...prev,
        { role: 'assistant', content: responseText }
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        { role: 'assistant', content: "আমি দুঃখিত, জেমিনি ওমনি সার্ভারে সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeepDive = (item: Suggestion) => {
    const query = `আমি '${item.title}' টিপসটি সম্পর্কে বিস্তারিত জানতে চাই। ${item.desc} কাপড়ের সঠিক কাটিং পরিমাপ, ড্রাফটিং ড্রইং টেকনিক এবং সেলাই করার জন্য অতিরিক্ত কী কী সর্তকতা অবলম্বন করতে হবে সেসম্পর্কে আমাকে ধাপে ধাপে বুঝিয়ে বলো।`;
    handleSendMessage(query);
  };

  const handleQuickAction = (actionType: string) => {
    let query = '';
    if (actionType === 'yardage') {
      query = '৪৩ ইঞ্চি বহরের সুতির বা জর্জেট কাপড়ে সাধারণ কামিজ ও সালওয়ার তৈরির জন্য শরীরের মাপে কত গজ কাপড় লাগে? হিসাবের শর্টকাট ফর্মুলা দাও।';
    } else if (actionType === 'kameez') {
      query = 'একজন সাধারণ বডি হাইটের মানুষের জন্য কামিজের আরমহোল (Armhole) বা মোহড়া কাটার সঠিক সূত্র ও গভীরতার নিয়ম কী কী?';
    } else if (actionType === 'blouse') {
      query = 'ব্লাউজের প্রিন্সেস কাট ডার্ট (Princess Cut Dart) প্লেসমেন্ট করতে হলে বক্ষ (Bust Spacing) মেজারমেন্ট কিভাবে হিসাব করতে হয়?';
    } else if (actionType === 'saving') {
      query = 'কাপড় সাশ্রয় করার জন্য প্যাটার্ন প্লেসমেন্ট ও ডুপ্লেক্স লেআউট করার প্রফেশনাল টেকনিকগুলো কী কী?';
    }
    handleSendMessage(query);
  };

  const handleClearChat = () => {
    setChatMessages([
      {
        role: 'assistant',
        content: 'চ্যাট হিস্টোরি ক্লিয়ার করা হয়েছে। নতুন প্রশ্ন জিজ্ঞেস করতে পারেন!'
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[700px] bg-[#0c0e15] rounded-[30px] overflow-hidden text-[#e2e8f0]">
      
      {/* Sidebar Header */}
      <div className="bg-[#10141e] px-5 py-4 flex items-center justify-between border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <span className="absolute inset-0 bg-amber-500/20 rounded-full animate-ping" />
            <Bot className="w-5 h-5 text-amber-500 relative z-10" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-black text-white uppercase tracking-wider font-sans">ওমনি ফ্ল্যাশ ওস্তাদ</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-[9px] text-slate-500 font-mono tracking-tight leading-none mt-1">Bespoke Tailoring & Drafting Companion</p>
          </div>
        </div>
        
        <button 
          onClick={handleClearChat}
          className="p-1 px-2.5 hover:bg-white/10 rounded-lg text-[9px] text-[#f59e0b] hover:text-[#fbbf24] transition-all font-sans bg-white/5 border border-amber-500/15"
          title="নতুন করে শুরু"
        >
          <Trash2 className="w-3.5 h-3.5 inline mr-1" />
          ক্লিয়ার
        </button>
      </div>

      {/* Quick Quick-Action buttons */}
      <div className="bg-[#0b0c10] px-4 py-2 border-b border-white/5 flex gap-1.5 overflow-x-auto scrollbar-none items-center shrink-0">
        <button onClick={() => handleQuickAction('yardage')} className="text-[9px] font-bold px-2 py-1.5 bg-[#141923] text-slate-300 border border-white/5 rounded-lg whitespace-nowrap hover:bg-[#1e2535] hover:text-white hover:border-amber-500/30 transition-all">গজ কাপড় হিসাব</button>
        <button onClick={() => handleQuickAction('kameez')} className="text-[9px] font-bold px-2 py-1.5 bg-[#141923] text-slate-300 border border-white/5 rounded-lg whitespace-nowrap hover:bg-[#1e2535] hover:text-white hover:border-amber-500/30 transition-all">গলা ও মোহড়া কাটিং</button>
        <button onClick={() => handleQuickAction('saving')} className="text-[9px] font-bold px-2 py-1.5 bg-[#141923] text-slate-300 border border-white/5 rounded-lg whitespace-nowrap hover:bg-[#1e2535] hover:text-white hover:border-amber-500/30 transition-all">১৫% কাপড় সাশ্রয়</button>
      </div>

      {/* Accordion Toggle for Smart Tips List */}
      <div className="bg-[#10141e] border-b border-white/5 px-4 py-2.5 shrink-0 text-slate-400 text-xs">
        <button 
          onClick={() => setShowTips(!showTips)}
          className="w-full flex items-center justify-between font-bold text-slate-300 hover:text-amber-400 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500 animate-pulse" />
            <span>ওস্তাদি টিপস লাইব্রেরি (Bespoke Tips)</span>
          </div>
          <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${showTips ? 'rotate-90' : ''}`} />
        </button>

        <AnimatePresence>
          {showTips && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-2 space-y-2 max-h-48 overflow-y-auto"
            >
              <div className="flex gap-1.5 mb-2 overflow-x-auto pb-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all border ${
                      activeCategory === cat 
                        ? 'bg-amber-500 text-neutral-950 border-amber-500' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {filteredSuggestions.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => {
                    handleDeepDive(item);
                    setShowTips(false);
                  }}
                  className="bg-[#141822] p-2.5 rounded-xl border border-white/5 hover:border-amber-500/30 hover:bg-[#1c2230] transition-all cursor-pointer flex gap-3 text-slate-300 group"
                >
                  <div className="w-7 h-7 rounded-lg bg-black/40 flex items-center justify-center shrink-0 group-hover:text-amber-500">
                    <item.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-[10px] font-black pointer-events-none group-hover:text-amber-400 transition-colors">{item.title}</h4>
                    <p className="text-[9px] text-slate-500 leading-tight block line-clamp-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0a0c11]">
        <AnimatePresence initial={false}>
          {chatMessages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 shadow-xl border ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-neutral-800 to-neutral-950 border-white/10 text-white rounded-tr-none'
                  : 'bg-[#151a24] border-[#222938] text-slate-200 rounded-tl-none'
              }`}>
                {/* User/Assistant Identity Stamp */}
                <div className="flex items-center gap-1.5 mb-1 bg-black/20 px-2 py-0.5 rounded-md w-fit">
                  {msg.role === 'user' ? (
                    <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest">YOU</span>
                  ) : (
                    <span className="text-[8px] font-black text-[#f59e0b] uppercase tracking-widest">GEMINI OMNI</span>
                  )}
                </div>

                <div className="markdown-body text-xs leading-relaxed overflow-x-auto font-sans selection:bg-amber-500/40 select-text">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-[#121620] border border-white/5 rounded-2xl rounded-tl-none px-4 py-3.5 flex items-center gap-2.5 shadow-xl max-w-[85%]">
              <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
              <span className="text-[9px] text-slate-400 font-bold animate-pulse uppercase tracking-wider">ডাইমেনশন কাটিং হিসাব কষা হচ্ছে...</span>
            </div>
          </motion.div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Tray */}
      <div className="p-3.5 bg-[#10141e] border-t border-white/5 flex gap-2 items-center shrink-0">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          disabled={isLoading}
          placeholder="গলার মাপ বা কাপড় সাশ্রয়ের কথা ওস্তাদকে জিজ্ঞেস করুন..."
          className="flex-1 bg-[#161c2b] border border-[#232c42] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500/50 text-white placeholder-slate-500 transition-all disabled:opacity-50"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !inputMessage.trim()}
          className="p-3 bg-amber-500 text-neutral-950 rounded-xl hover:bg-amber-400 disabled:opacity-30 disabled:hover:bg-amber-500 transition-all flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/10 active:scale-[0.96]"
          title="পাঠান"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
}
