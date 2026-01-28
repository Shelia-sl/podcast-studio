import { useState, useRef, useEffect } from 'react';
import { Send, Hash, Plus, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from './MessageBubble';
import { mockDiscussions, currentUser, users } from '@/data/mock';
import type { Message } from '@/types';

interface DiscussionPanelProps {
  topicId?: string;
}

export function DiscussionPanel({ }: DiscussionPanelProps) {
  const [discussions] = mockDiscussions;
  const [messages, setMessages] = useState<Message[]>(discussions.messages);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      content: inputValue.trim(),
      author: currentUser,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');

    // Simulate AI response
    if (inputValue.includes('?') || inputValue.includes('？')) {
      setIsTyping(true);
      setTimeout(() => {
        const aiResponse: Message = {
          id: `m${Date.now() + 1}`,
          content: '这是一个很好的问题！根据最新的信息，我可以补充一些数据...',
          author: users.find(u => u.role === 'ai')!,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, aiResponse]);
        setIsTyping(false);
      }, 2000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Quick mention
  const insertMention = (name: string) => {
    setInputValue(prev => prev + `@${name} `);
    inputRef.current?.focus();
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Hash className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{discussions.title}</h2>
            <p className="text-xs text-muted-foreground">
              {discussions.participants.length} 人参与讨论
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {discussions.participants.slice(0, 3).map((p) => (
              <Avatar key={p.id} className="w-7 h-7 border-2 border-background">
                <AvatarImage src={p.avatar} />
                <AvatarFallback className="text-xs">{p.name[0]}</AvatarFallback>
              </Avatar>
            ))}
          </div>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={message.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <MessageBubble message={message} />
            </div>
          ))}
          
          {isTyping && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <Avatar className="w-8 h-8 bg-primary/20">
                <AvatarImage src={users.find(u => u.role === 'ai')?.avatar} />
                <AvatarFallback className="text-xs">AI</AvatarFallback>
              </Avatar>
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Quick Mentions */}
      <div className="px-4 py-2 border-t border-border bg-secondary/30">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">快速@:</span>
          {discussions.participants.filter(p => p.role !== 'ai').map((p) => (
            <button
              key={p.id}
              onClick={() => insertMention(p.name)}
              className="text-xs px-2 py-1 rounded-full bg-secondary hover:bg-primary/20 hover:text-primary transition-colors"
            >
              {p.name}
            </button>
          ))}
          <button
            onClick={() => insertMention('AI助手')}
            className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
          >
            AI助手
          </button>
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-3">
          <Button variant="outline" size="icon" className="shrink-0">
            <Plus className="w-5 h-5" />
          </Button>
          <div className="flex-1 flex gap-2">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入消息... 使用 @ 提及他人"
              className="flex-1"
            />
            <Button 
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="gap-2"
            >
              <Send className="w-4 h-4" />
              发送
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
