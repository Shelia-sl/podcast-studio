import { useState } from 'react';
import { ThumbsUp, MessageCircle, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Topic } from '@/types';

interface TopicCardProps {
  topic: Topic;
  isSelected: boolean;
  onSelect: () => void;
  onVote: () => void;
  onDiscuss: () => void;
}

export function TopicCard({ topic, isSelected, onSelect, onVote, onDiscuss }: TopicCardProps) {
  const [showAngles, setShowAngles] = useState(false);
  const [hasVoted, setHasVoted] = useState(topic.hasVoted || false);
  const [voteCount, setVoteCount] = useState(topic.votes);

  const handleVote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasVoted) {
      setVoteCount(v => v - 1);
    } else {
      setVoteCount(v => v + 1);
    }
    setHasVoted(!hasVoted);
    onVote();
  };

  return (
    <div
      onClick={onSelect}
      className={cn(
        'p-4 rounded-xl border cursor-pointer transition-all duration-200',
        isSelected
          ? 'bg-primary/5 border-primary'
          : 'bg-card border-border hover:border-muted-foreground/30 hover:-translate-y-0.5'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground line-clamp-2">{topic.title}</h3>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge variant="secondary" className="text-xs">
              {topic.source}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {topic.createdAt.toLocaleDateString('zh-CN')}
            </span>
          </div>
        </div>
        {topic.sourceUrl && (
          <a
            href={topic.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-muted-foreground" />
          </a>
        )}
      </div>

      {/* Summary */}
      <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{topic.summary}</p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {topic.tags.map((tag) => (
          <span
            key={tag}
            className="text-[10px] px-2 py-0.5 bg-secondary text-muted-foreground rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Angles */}
      <div className="mt-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowAngles(!showAngles);
          }}
          className="flex items-center gap-1 text-xs text-primary hover:underline"
        >
          {showAngles ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          选题角度 ({topic.angles.length})
        </button>
        
        {showAngles && (
          <ul className="mt-2 space-y-1.5 animate-fade-in-up">
            {topic.angles.map((angle, index) => (
              <li
                key={index}
                className="text-xs text-muted-foreground pl-3 border-l-2 border-primary/30"
              >
                {angle}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleVote}
          className={cn(
            'flex-1 gap-2 text-xs',
            hasVoted && 'text-primary bg-primary/10'
          )}
        >
          <ThumbsUp className={cn('w-3.5 h-3.5', hasVoted && 'fill-current')} />
          {voteCount}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onDiscuss();
          }}
          className="flex-1 gap-2 text-xs"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          {topic.comments}
        </Button>
      </div>
    </div>
  );
}
