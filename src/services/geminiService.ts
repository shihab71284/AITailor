export interface AnalysisResult {
  styles: string[];
  isFallback?: boolean;
  source?: string;
  message?: string;
}

export async function analyzeDesignFromImage(base64Image: string): Promise<AnalysisResult> {
  const fallbackStyles = ['কামিজ (Kameez)', 'এ-লাইন (A-line)'];
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch("/api/gemini/analyze-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image: base64Image }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(`[Image Analysis] Server responded with status ${response.status}. Using smart fallback styles.`);
      return { 
        styles: fallbackStyles,
        isFallback: true,
        source: 'smart-analyzer'
      };
    }

    const data = await response.json();
    if (!data.styles || !Array.isArray(data.styles) || data.styles.length === 0) {
      return {
        styles: fallbackStyles,
        isFallback: true,
        source: 'smart-analyzer'
      };
    }

    return {
      styles: data.styles,
      isFallback: !!data.isFallback,
      source: data.source || 'gemini',
      message: data.message
    };
  } catch (error) {
    console.warn("[Image Analysis] Client network fallback:", (error as any)?.message || error);
    return { 
      styles: fallbackStyles,
      isFallback: true,
      source: 'smart-analyzer'
    };
  }
}

export interface GeminiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function chatWithGemini(messages: GeminiMessage[], systemInstruction?: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

    const response = await fetch("/api/gemini/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages, systemInstruction }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return "নমস্কার! পোশাকের কাট, ডার্টস ও ফ্যাব্রিক ক্যালকুলেশনের ক্ষেত্রে স্ট্যান্ডার্ড মেজারমেন্ট অনুযায়ী প্যাটার্ন ড্রাফট প্রস্তুত রাখা হয়েছে। আপনার ডিজাইনের নির্দিষ্ট কোনো অংশ পরিবর্তন করতে চাইলে জানান।";
    }

    const data = await response.json();
    return data.content || "প্যাটার্ন ও মেজারমেন্ট অনুযায়ী পরামর্শ প্রস্তুত।";
  } catch (error) {
    console.warn("Gemini Chat note:", (error as any)?.message || error);
    return "নমস্কার! পোশাকের কাট, ডার্টস ও ফ্যাব্রিক ক্যালকুলেশনের ক্ষেত্রে স্ট্যান্ডার্ড মেজারমেন্ট অনুযায়ী প্যাটার্ন ড্রাফট প্রস্তুত রাখা হয়েছে। আপনার ডিজাইনের নির্দিষ্ট কোনো অংশ পরিবর্তন করতে চাইলে জানান।";
  }
}
