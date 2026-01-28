import type { Topic } from '@/types';

// API Base URL - 自动检测环境
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatResponse {
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
  }>;
  fallback?: boolean;
  error?: string;
}

interface TopicsResponse {
  topics: Topic[];
  fallback?: boolean;
  error?: string;
  message?: string;
}

/**
 * 与 Kimi AI 对话
 */
export async function chatWithAI(
  messages: ChatMessage[],
  model: string = 'moonshot-v1-8k'
): Promise<ChatResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, model }),
    });

    // 检查响应是否是 JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('Non-JSON response:', text.substring(0, 500));
      throw new Error('API returned non-JSON response');
    }

    const data = await response.json();

    if (data.error && !data.fallback) {
      throw new Error(data.message || 'API error');
    }

    return data;
  } catch (error: any) {
    console.error('Chat API error:', error);
    // 返回 fallback 响应
    return {
      fallback: true,
      error: error.message,
      choices: [{
        message: {
          role: 'assistant',
          content: 'AI 服务暂时不可用。请检查 API 配置或稍后重试。'
        }
      }]
    };
  }
}

/**
 * 生成播客选题
 */
export async function generateTopics(): Promise<TopicsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-topics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    // 检查响应是否是 JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('Non-JSON response:', text.substring(0, 500));
      throw new Error('API returned non-JSON response');
    }

    const data = await response.json();

    if (data.error && !data.fallback) {
      throw new Error(data.message || 'Failed to generate topics');
    }

    // Add default fields if missing
    if (data.topics) {
      data.topics = data.topics.map((topic: Partial<Topic>, index: number) => ({
        id: topic.id || `generated-${index}`,
        title: topic.title || '未命名选题',
        summary: topic.summary || '',
        source: topic.source || 'AI生成',
        angles: topic.angles || [],
        tags: topic.tags || ['AI'],
        votes: 0,
        comments: 0,
        createdAt: new Date(),
        ...topic,
      }));
    }

    return data;
  } catch (error: any) {
    console.error('Generate topics error:', error);
    return {
      fallback: true,
      error: error.message,
      topics: [],
      message: '无法连接到 AI 服务，请检查配置'
    };
  }
}

/**
 * 优化播客框架
 */
export async function optimizeFramework(framework: {
  sections: Array<{
    title: string;
    duration: number;
    description: string;
  }>;
  totalDuration: number;
}): Promise<string> {
  const prompt = `请优化以下播客框架，提供改进建议：

当前框架：
${framework.sections
  .map(
    (s, i) =>
      `${i + 1}. ${s.title} (${Math.floor(s.duration / 60)}分钟) - ${s.description}`
  )
  .join('\n')}

总时长：${Math.floor(framework.totalDuration / 60)}分钟

请提供：
1. 框架整体评价
2. 具体改进建议
3. 可能遗漏的内容点`;

  try {
    const response = await chatWithAI([{ role: 'user', content: prompt }]);
    return response.choices[0].message.content;
  } catch (error) {
    return '无法获取 AI 建议，请稍后重试。';
  }
}

/**
 * 润色文字稿
 */
export async function polishScript(scriptContent: string): Promise<string> {
  const prompt = `请润色以下播客文字稿，使其更加流畅自然：

${scriptContent}

要求：
1. 保持对话的口语化风格
2. 优化语句通顺度
3. 保持原意不变
4. 标注修改建议`;

  try {
    const response = await chatWithAI([{ role: 'user', content: prompt }]);
    return response.choices[0].message.content;
  } catch (error) {
    return '无法润色，请稍后重试。';
  }
}

/**
 * 推荐素材
 */
export async function recommendMaterials(
  topic: string
): Promise<
  Array<{
    title: string;
    type: string;
    description: string;
  }>
> {
  const prompt = `请为以下播客选题推荐相关的参考资料：

选题：${topic}

请推荐 3-5 个相关的文章、论文或视频资源，按以下格式返回：
{
  "materials": [
    {
      "title": "资源标题",
      "type": "article|video|paper",
      "description": "简要说明"
    }
  ]
}`;

  try {
    const response = await chatWithAI(
      [{ role: 'user', content: prompt }],
      'moonshot-v1-32k'
    );

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0]);
      return data.materials || [];
    }
  } catch (error) {
    console.error('Recommend materials error:', error);
  }

  return [];
}
