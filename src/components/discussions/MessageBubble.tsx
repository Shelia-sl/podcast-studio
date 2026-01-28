import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Link2, FileText } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
  isReply?: boolean;
}

export function MessageBubble({ message, isReply }: MessageBubbleProps) {
  const isAI = message.author.role === 'ai';

  // Parse mentions in content
  const renderContent = (content: string) => {
    const parts = content.split(/(@\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        return (
          <span key={index} className="text-primary font-medium">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className={`flex gap-3 ${isReply ? 'ml-12 mt-2' : ''}`}>
      <div className="relative flex-shrink-0">
        <Avatar className={`w-8 h-8 ${isAI ? 'bg-primary/20' : ''}`}>
          <AvatarImage src={message.author.avatar} />
          <AvatarFallback className="text-xs">{message.author.name[0]}</AvatarFallback>
        </Avatar>
        {message.author.isOnline && (
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-background rounded-full" />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{message.author.name}</span>
          {isAI && (
            <span className="text-[10px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">
              AI
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            {format(message.timestamp, 'HH:mm', { locale: zhCN })}
          </span>
        </div>
        
        <div className="mt-1 text-sm text-foreground leading-relaxed">
          {renderContent(message.content)}
        </div>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {message.attachments.map((attachment) => (
              <a
                key={attachment.id}
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors text-sm"
              >
                {attachment.type === 'link' && <Link2 className="w-4 h-4 text-primary" />}
                {attachment.type === 'file' && <FileText className="w-4 h-4 text-primary" />}
                <span className="flex-1 truncate">{attachment.title || attachment.url}</span>
              </a>
            ))}
          </div>
        )}

        {/* Replies */}
        {message.replies && message.replies.length > 0 && (
          <div className="mt-2">
            {message.replies.map((reply) => (
              <MessageBubble key={reply.id} message={reply} isReply />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
