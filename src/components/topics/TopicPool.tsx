import { useState, useMemo } from 'react';
import { RefreshCw, Sparkles, Filter, Lightbulb, AlertCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TopicCard } from './TopicCard';
import { generateTopics } from '@/services/kimiApi';
import { mockTopics } from '@/data/mock';
import type { Topic } from '@/types';

interface TopicPoolProps {
  onSelectTopic: (topicId: string) => void;
  onDiscussTopic: (topicId: string) => void;
  selectedTopicId?: string;
}

export function TopicPool({ onSelectTopic, onDiscussTopic, selectedTopicId }: TopicPoolProps) {
  const [topics, setTopics] = useState<Topic[]>(mockTopics);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUsingMockData, setIsUsingMockData] = useState(true);
  const [apiMessage, setApiMessage] = useState<string | null>(null);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    topics.forEach(t => t.tags.forEach(tag => tags.add(tag)));
    return Array.from(tags);
  }, [topics]);

  // Filter topics
  const filteredTopics = useMemo(() => {
    return topics.filter(topic => {
      const matchesSearch = !searchQuery || 
        topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTag = !selectedTag || topic.tags.includes(selectedTag);
      return matchesSearch && matchesTag;
    });
  }, [topics, searchQuery, selectedTag]);

  // Sort by votes
  const sortedTopics = useMemo(() => {
    return [...filteredTopics].sort((a, b) => b.votes - a.votes);
  }, [filteredTopics]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setError(null);
    setApiMessage(null);
    
    try {
      const data = await generateTopics();
      
      // 检查是否是 fallback 响应
      if (data.fallback) {
        setIsUsingMockData(true);
        if (data.message) {
          setApiMessage(data.message);
        }
        // 如果没有返回 topics，保持原有数据
        if (!data.topics || data.topics.length === 0) {
          setApiMessage(data.message || 'AI 服务未配置，显示演示数据');
        } else {
          setTopics(data.topics);
        }
      } else if (data.topics && data.topics.length > 0) {
        setTopics(data.topics);
        setIsUsingMockData(false);
        setApiMessage(null);
      }
    } catch (err: any) {
      console.error('Failed to generate topics:', err);
      setError(err.message || '生成选题失败，请稍后重试');
      setIsUsingMockData(true);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleVote = (topicId: string) => {
    setTopics(prev => prev.map(t => {
      if (t.id === topicId) {
        return {
          ...t,
          hasVoted: !t.hasVoted,
          votes: t.hasVoted ? t.votes - 1 : t.votes + 1
        };
      }
      return t;
    }));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">AI 选题池</h1>
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="w-3 h-3" />
              AI 生成
            </Badge>
            {isUsingMockData && (
              <Badge variant="outline" className="text-amber-500 border-amber-500">
                演示模式
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            基于最新 AI 行业动态智能生成，共 {topics.length} 个选题
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          disabled={isRefreshing}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className={isRefreshing ? 'animate-spin' : ''} />
          刷新选题
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="m-4 mb-0">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Info Alert */}
      {apiMessage && (
        <Alert className="m-4 mb-0 bg-amber-500/10 border-amber-500/30">
          <Info className="w-4 h-4 text-amber-500" />
          <AlertDescription className="text-amber-600">
            {apiMessage}
            {isUsingMockData && (
              <span className="block mt-1 text-xs">
                提示：在 Netlify 环境变量中设置 KIMI_API_KEY 可启用真实 AI
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="搜索选题..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        {/* Tag filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTag(null)}
            className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
              selectedTag === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            全部
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                selectedTag === tag
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {sortedTopics.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Lightbulb className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">暂无匹配选题</h3>
            <p className="text-sm text-muted-foreground mt-1">
              尝试调整搜索条件或筛选标签
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {sortedTopics.map((topic, index) => (
              <div
                key={topic.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <TopicCard
                  topic={topic}
                  isSelected={selectedTopicId === topic.id}
                  onSelect={() => onSelectTopic(topic.id)}
                  onVote={() => handleVote(topic.id)}
                  onDiscuss={() => onDiscussTopic(topic.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="p-4 border-t border-border bg-secondary/30">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            显示 {sortedTopics.length} 个选题
          </span>
          <span className="text-muted-foreground">
            总投票数: {topics.reduce((sum, t) => sum + t.votes, 0)}
          </span>
        </div>
      </div>
    </div>
  );
}
