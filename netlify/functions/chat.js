// Netlify Function: Chat with Kimi AI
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

  // Allow POST and GET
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
    console.log('KIMI_API_KEY not configured');
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        fallback: true,
        message: 'KIMI_API_KEY not configured. Please set it in Netlify Environment Variables.',
        choices: [{
          message: {
            role: 'assistant',
            content: 'AI 服务未配置。请在 Netlify 环境变量中设置 KIMI_API_KEY。'
          }
        }]
      }),
    };
  }

  try {
    let messages = [];
    let model = 'moonshot-v1-8k';

    // 解析请求体
    if (event.body) {
      try {
        const body = JSON.parse(event.body);
        messages = body.messages || [];
        model = body.model || 'moonshot-v1-8k';
      } catch (e) {
        console.log('Failed to parse body, using defaults');
      }
    }

    console.log('Calling Kimi API with', messages.length, 'messages');

    const response = await fetch(`${KIMI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KIMI_API_KEY}`,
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

请提供专业、简洁、实用的建议。`,
          },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Kimi API error:', response.status, errorText);
      throw new Error(`Kimi API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Kimi API response received');

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        fallback: true,
        error: error.message,
        choices: [{
          message: {
            role: 'assistant',
            content: '抱歉，AI 服务暂时不可用。请稍后重试或检查 API 配置。'
          }
        }]
      }),
    };
  }
};
