import { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Lightbulb, LayoutList, FolderOpen, FileText, Send, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { chatWithAI } from '@/services/kimiApi';
import { mockAISuggestions, users } from '@/data/mock';
import type { AISuggestion } from '@/types';

interface AIAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentContext?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function AIAssistantPanel({ isOpen, onClose }: AIAssistantPanelProps) {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(mockAISuggestions);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: '你好！我是你的 AI 播客助手。我可以帮你生成选题建议、优化框架结构、推荐素材或润色文字稿。有什么我可以帮忙的吗？',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUsingRealAI, setIsUsingRealAI] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const aiUser = users.find(u => u.role === 'ai')!;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleApplySuggestion = (id: string) => {
    setSuggestions(prev => prev.map(s => 
      s.id === id ? { ...s, applied: true } : s
    ));
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: `m${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setChatMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);
    setError(null);

    try {
      // Build message history for API
      const apiMessages = chatMessages.map(m => ({
        role: m.role,
        content: m.content
      }));
      apiMessages.push({ role: 'user', content: userMessage.content });

      const response = await chatWithAI(apiMessages);
      
      const aiMessage: ChatMessage = {
        id: `m${Date.now() + 1}`,
        role: 'assistant',
        content: response.choices[0].message.content,
        timestamp: new Date(),
      };
      
      setChatMessages(prev => [...prev, aiMessage]);
      setIsUsingRealAI(true);
    } catch (err: any) {
      console.error('Chat error:', err);
      setError(err.message || 'AI 服务暂时不可用');
      
      // Fallback to mock response
      const fallbackResponses = [
        '这是一个很好的想法！让我为你整理一些相关的资料...',
        '根据本周的行业动态，我建议关注以下几个方向...',
        '我来帮你优化一下这个框架结构，让它更加流畅...',
        '我发现了一篇相关的文章，可以添加到素材库中。',
      ];
      const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      
      const aiMessage: ChatMessage = {
        id: `m${Date.now() + 1}`,
        role: 'assistant',
        content: randomResponse + '\n\n（演示模式：请配置 KIMI_API_KEY 获取真实 AI 回复）',
        timestamp: new Date(),
      };
      
      setChatMessages(prev => [...prev, aiMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickActions = [
    { id: 'topic', label: '生成选题', icon: Lightbulb },
    { id: 'framework', label: '优化框架', icon: LayoutList },
    { id: 'material', label: '推荐素材', icon: FolderOpen },
    { id: 'script', label: '润色文字稿', icon: FileText },
  ];

  const getSuggestionIcon = (type: AISuggestion['type']) => {
    switch (type) {
      case 'topic': return Lightbulb;
      case 'framework': return LayoutList;
      case 'material': return FolderOpen;
      case 'script': return FileText;
      default: return Sparkles;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-16 bottom-0 w-80 bg-card border-l border-border flex flex-col z-40 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="w-9 h-9 bg-primary/20">
              <AvatarImage src={aiUser.avatar} />
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
            <span className={cn(
              "absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-card rounded-full",
              isUsingRealAI ? "bg-emerald-500" : "bg-amber-500"
            )} />
          </div>
          <div>
            <h3 className="font-semibold">AI 助手</h3>
            <p className={cn(
              "text-xs",
              isUsingRealAI ? "text-emerald-500" : "text-amber-500"
            )}>
              {isUsingRealAI ? "Kimi AI 在线" : "演示模式"}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="m-3">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      {/* Quick Actions */}
      <div className="p-3 border-b border-border">
        <p className="text-xs text-muted-foreground mb-2">快捷操作</p>
        <div className="grid grid-cols-2 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => {
                  setInputValue(`帮我${action.label}`);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-primary/10 hover:text-primary transition-colors text-left"
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="p-3 border-b border-border bg-secondary/30">
          <p className="text-xs text-muted-foreground mb-2">智能建议</p>
          <div className="space-y-2">
            {suggestions.filter(s => !s.applied).slice(0, 2).map((suggestion) => {
              const Icon = getSuggestionIcon(suggestion.type);
              return (
                <div
                  key={suggestion.id}
                  className="p-2 rounded-lg bg-card border border-border text-sm"
                >
                  <div className="flex items-start gap-2">
                    <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs leading-relaxed flex-1">{suggestion.content}</p>
                  </div>
                  <div className="flex justify-end gap-1 mt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-xs"
                      onClick={() => setSuggestions(prev => prev.filter(s => s.id !== suggestion.id))}
                    >
                      忽略
                    </Button>
                    <Button
                      size="sm"
                      className="h-6 text-xs gap-1"
                      onClick={() => handleApplySuggestion(suggestion.id)}
                    >
                      <Check className="w-3 h-3" />
                      应用
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-4">
          {chatMessages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-2',
                message.role === 'user' ? 'flex-row-reverse' : ''
              )}
            >
              <Avatar className={cn(
                'w-7 h-7',
                message.role === 'assistant' ? 'bg-primary/20' : ''
              )}>
                <AvatarImage 
                  src={message.role === 'assistant' ? aiUser.avatar : undefined} 
                />
                <AvatarFallback className="text-[10px]">
                  {message.role === 'assistant' ? 'AI' : '我'}
                </AvatarFallback>
              </Avatar>
              <div
                className={cn(
                  'max-w-[80%] p-3 rounded-2xl text-sm whitespace-pre-wrap',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-secondary rounded-bl-md'
                )}
              >
                {message.content}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-2">
              <Avatar className="w-7 h-7 bg-primary/20">
                <AvatarImage src={aiUser.avatar} />
                <AvatarFallback className="text-[10px]">AI</AvatarFallback>
              </Avatar>
              <div className="bg-secondary p-3 rounded-2xl rounded-bl-md">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="询问 AI 助手..."
            className="flex-1"
          />
          <Button 
            size="icon" 
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
