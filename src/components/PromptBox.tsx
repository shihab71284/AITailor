import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface PromptBoxProps {
  title: string;
  content: string;
}

const PromptBox: React.FC<PromptBoxProps> = ({ title, content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#111522]/90 border border-white/5 rounded-2xl overflow-hidden shadow-2xl mb-6 transition-all duration-300 hover:border-amber-500/20 hover:shadow-[0_10px_35px_rgba(0,0,0,0.6)]">
      <div className="bg-[#182030]/80 px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400/90 font-sans">{title}</h3>
        <button 
          onClick={handleCopy}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide
            transition-all duration-300 active:scale-[0.95]
            ${copied 
              ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400' 
              : 'bg-[#10141e] border border-white/10 text-slate-300 hover:bg-amber-500 hover:text-neutral-950 hover:border-amber-500'}
          `}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'কপি হয়েছে!' : 'কপি করুন'}
        </button>
      </div>
      <div className="p-5 bg-black/20">
        <div className="bg-[#090b10] text-slate-300 p-4 rounded-xl font-mono text-xs leading-relaxed selection:bg-amber-500/30 prose prose-invert max-w-none border border-white/5">
          <div className="markdown-body">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptBox;
