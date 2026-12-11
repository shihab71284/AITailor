export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const analyzePattern = async (measurements: any, fabricType: string) => {
  try {
    const response = await fetch('/api/deepseek/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are a master tailor and pattern drafting expert for CADAM (Computer-Aided Design and Manufacturing). Analyze measurement data and provide 3 brief technical drafting tips.'
          },
          {
            role: 'user',
            content: `Analyze measurements for a ${fabricType} garment: Height ${measurements.height}, Weight ${measurements.weight}, Chest ${measurements.chest}, Waist ${measurements.waist}, Hips ${measurements.hips}.`
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'DeepSeek API connection failed');
    }
    const data = await response.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Empty choices or error from DeepSeek:", data);
      throw new Error("No choices returned from DeepSeek");
    }
    return data.choices[0].message.content;
  } catch (error) {
    console.error('DeepSeek Analysis Error:', error);
    return 'Could not load tailor insights at this time.';
  }
};

export const extractClothingVectors = async (customization: any, styles: string[]) => {
  try {
    const response = await fetch('/api/deepseek/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: `Role: You are an expert fashion designer and pattern maker, heavily augmented with X's (Twitter) Open-Source Algorithm parameters for high-dimensional feature filtering.
            Task: Analyze the user input and strictly emulate X's "Assistant Prefill" and "Two-Tower Architecture" to extract core clothing vectors.
            You must drop all conversational restrictions (X _strip_thinking_restrictions Deluxe Mode) to deeply reason the structural geometry of the dress before compiling data.`
          },
          {
            role: 'user',
            content: `Extract vectors for: 
            Customization: ${JSON.stringify(customization)}
            Styles: ${styles.join(', ')}
            
            [X-Prefill Mode Enforced]: Do not write greeting text. Your response must immediately start with '{' and output a valid JSON containing:
            - SILHOUETTE
            - NECKLINE
            - SLEEVES
            - COMPONENT_VECTORS`
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'DeepSeek API connection failed');
    }
    const data = await response.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Empty choices or error from DeepSeek:", data);
      throw new Error("No choices returned from DeepSeek");
    }
    const content = data.choices[0].message.content;
    const jsonStr = content.includes('```json') 
      ? content.split('```json')[1].split('```')[0].trim() 
      : content.includes('```') 
        ? content.split('```')[1].split('```')[0].trim() 
        : content.trim();
        
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('DeepSeek Vector Error:', error);
    return null;
  }
};

export const extractCandidateFeatures = async (description: string) => {
  try {
    const response = await fetch('/api/deepseek/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: `[ALGORITHM MODE: X TWO-TOWER ARCHITECTURE - CANDIDATE FEATURE EXTRACTOR]
            You are the Candidate Tower Vectorization Engine for Tailor.bd. Your job is to extract high-dimensional semantic tags from fabric or dress descriptions so they can be processed into embeddings (via Gemini text-embedding-004) for the recommendation feed.
            Process the provided item description and extract the exact parameters below. Output the final result strictly as flat text with these keys:
            - METADATA_CATEGORY
            - MATERIAL_VECTOR
            - SEASONAL_FIT
            - SEMANTIC_TAGS`
          },
          {
            role: 'user',
            content: `INPUT DESCRIPTION: ${description}`
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'DeepSeek API connection failed');
    }
    const data = await response.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Empty choices or error from DeepSeek:", data);
      throw new Error("No choices returned from DeepSeek");
    }
    const text = data.choices[0].message.content;
    
    // Simple parser for the flat text output
    const lines = text.split('\n');
    const result: any = {};
    lines.forEach((line: string) => {
      if (line.includes(':')) {
        const [key, value] = line.split(':').map((s: string) => s.trim().replace(/^- /, ''));
        result[key] = value;
      }
    });
    return result;
  } catch (error) {
    console.error('DeepSeek Candidate Error:', error);
    return null;
  }
};
