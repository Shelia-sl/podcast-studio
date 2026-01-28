import type { VercelRequest, VercelResponse } from '@vercel/node';

const KIMI_API_KEY = process.env.KIMI_API_KEY;
const KIMI_BASE_URL = 'https://api.moonshot.cn/v1';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!KIMI_API_KEY) {
    return res.status(500).json({ 
      error: 'KIMI_API_KEY not configured',
      message: '请在 Vercel 环境变量中设置 KIMI_API_KEY'
    });
  }

  const { messages, model = 'moonshot-v1-8k' } = req.body;

  try {
    const response = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIMI_API_KEY}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `你是 Podcast Studio 的 AI 播客助手，专门帮助播客创作者：
1. 生成 AI 行业选题建议
2. 优化播客框架结构
3. 推荐相关素材资料
4. 润色和优化文字稿

请提供专业、简洁、实用的建议。`
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Kimi API error: ${error}`);
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (error: any) {
    console.error('API Error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
}
