// Netlify Function: Generate podcast topics
exports.handler = async (event, context) => {
  // CORS headers - 必须放在最前面
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ message: 'CORS preflight OK' }),
    };
  }

  // Allow GET and POST
  if (event.httpMethod !== 'POST' && event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed', allowed: ['GET', 'POST'] }),
    };
  }

  const KIMI_API_KEY = process.env.KIMI_API_KEY;
  const KIMI_BASE_URL = 'https://api.moonshot.cn/v1';

  // 如果没有配置 API Key，返回友好的错误
  if (!KIMI_API_KEY) {
    console.log('KIMI_API_KEY not configured, returning fallback');
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        fallback: true,
        message: 'KIMI_API_KEY not configured. Please set it in Netlify Environment Variables.',
        topics: [],
      }),
    };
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
    console.log('Calling Kimi API...');
    
    const response = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIMI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'moonshot-v1-32k',
        messages: [
          {
            role: 'system',
            content: '你是专业的AI行业分析师和播客策划人，熟悉OpenAI、Google、Anthropic、Meta等公司的最新动态。',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Kimi API error:', response.status, errorText);
      throw new Error(`Kimi API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('Kimi API response received');
    
    const content = data.choices[0].message.content;

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const topicsData = JSON.parse(jsonMatch[0]);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(topicsData),
      };
    } else {
      throw new Error('Invalid response format from Kimi API');
    }
  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 200, // 返回 200 让前端能处理
      headers,
      body: JSON.stringify({
        fallback: true,
        error: error.message,
        message: 'Failed to generate topics from AI, using fallback data',
        topics: [],
      }),
    };
  }
};
