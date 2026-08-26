import OpenAI from 'openai';

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
}

export async function askYesNo(prompt: string, context?: string): Promise<'YES' | 'NO'> {
  const apiKey = process.env.OPENAI_API_KEY;
  
  // Mock mode: no API key or mock mode enabled
  if (!apiKey || apiKey === 'mock' || process.env.MOCK_MODE === 'true') {
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
    return Math.random() > 0.5 ? 'YES' : 'NO';
  }

  const client = getOpenAIClient();
  
  const systemPrompt = `You are a binary decision engine. 
Your ONLY valid outputs are "YES" or "NO" (exactly as written, uppercase, no punctuation, no explanation).
Answer the following question with YES or NO only.
${context ? `Context: ${context}` : ''}`;

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    max_tokens: 5,
    temperature: 0,
  });

  const text = response.choices[0]?.message?.content?.trim().toUpperCase() ?? '';
  
  if (text.includes('YES')) return 'YES';
  if (text.includes('NO')) return 'NO';
  
  // Default fallback
  return 'NO';
}
