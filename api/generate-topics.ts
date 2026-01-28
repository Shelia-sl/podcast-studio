import type { VercelRequest, VercelResponse } from '@vercel/node';

const KIMI_API_KEY = process.env.KIMI_API_KEY;
const KIMI_BASE_URL = 'https://api.moonshot.cn/v1';

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
      fallback: true,
      message: '使用模拟数据（请设置 KIMI_API_KEY 获取真实数据）'
    });
  }

  const prompt = `请根据最新的 AI 行业动态，生成 6 个适合播客讨论的选题。

要求：
1. 选题要覆盖最近 1-2 周的热点
2. 包括：大模型发布、AI产品更新、基模公司动态、行业趋势
3. 每个选题要有讨论价值

请按以下 JSON 格式返回：
{
  "topics": [
    {
      "id": "1",
      "title": "选题标题",
      "summary": "新闻摘要（80-120字）",
      "source": "信息来源",
      "angles": ["角度1", "角度2", "角度3"],
      "tags": ["标签1", "标签2"]
    }
  ]
}

只返回 JSON，不要其他内容。`;

  try {
    const response = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIMI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'moonshot-v1-32k',
        messages: [
          { 
            role: 'system', 
            content: '你是专业的AI行业分析师和播客策划人，熟悉OpenAI、Google、Anthropic、Meta等公司的最新动态。' 
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      throw new Error(`Kimi API error: ${await response.text()}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const topicsData = JSON.parse(jsonMatch[0]);
      res.status(200).json(topicsData);
    } else {
      throw new Error('Invalid response format');
    }
  } catch (error: any) {
    console.error('API Error:', error);
    res.status(500).json({ 
      error: 'Failed to generate topics',
      message: error.message,
      fallback: true
    });
  }
}
